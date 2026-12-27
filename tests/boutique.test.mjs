// Base neuve en mémoire : prix, commande, droits d'accès, suivi.
import { PGlite } from '@electric-sql/pglite'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { before, test } from 'node:test'

const db = new PGlite()
const lire = f => readFileSync(new URL(f, import.meta.url), 'utf8')
const q = async (sql, p) => (await db.query(sql, p)).rows
const UID = '00000000-0000-0000-0000-000000000001'
const en = async (role, f) => { await db.exec(`set role ${role}`); try { return await f() } finally { await db.exec('reset role') } }
let produit, commande

before(async () => {
  await db.exec(lire('supabase-local.sql'))
  await db.exec(lire('../supabase/installation.sql'))
  await db.exec(`insert into auth.users (id) values ('${UID}'); update public.reglages set valeur = '15000' where cle = 'taux'; update public.reglages set valeur = '620 00 00 00' where cle = 'gn'`)
  ;[produit] = await q(`insert into public.produits (nom, categorie, prix, prix_gnf) values ('Essai', 'mode', 1, 150000) returning *`)
})

test('prix FCFA calculé par la base', () => assert.equal(Number(produit.prix), 10000))

test('commande : le montant vient de la base et ne change plus', async () => {
  const [r] = await q(`select public.api_commande(null, $1, 'Client Essai', '620000000', 'Kaloum, Conakry', 'gn') as r`, [JSON.stringify([{ produit_id: Number(produit.id), quantite: 2 }])])
  commande = r.r
  assert.equal(Number(commande.total), 300000)
  await db.query('update public.produits set prix_gnf = 999000 where id = $1', [produit.id])
  const [c] = await q('select total from public.commandes where id = $1', [commande.id])
  assert.equal(Number(c.total), 300000)
})

test('un visiteur ne peut ni commander directement, ni lire les commandes ou les coûts', async () => {
  await en('anon', async () => {
    for (const sql of [
      `select public.creer_commande('[]', 'x', 'x', 'x', 'gn')`,
      `select public.api_commande(null, '[]', 'x', 'x', 'x', 'gn')`,
      'select * from public.commandes', 'select * from public.sources', 'select * from public.couts',
      'select * from public.lignes_vendues()',
      `insert into public.produits (nom, categorie, prix) values ('x', 'mode', 1)`,
    ]) await assert.rejects(db.query(sql), /permission denied/, sql)
  })
})

test('suivi : compte et bon code obligatoires', async () => {
  const [{ code }] = await q('select code from public.commandes where id = $1', [commande.id])
  const suivre = c => en('authenticated', () => q('select public.suivre_commande_code($1, $2) as r', [commande.id, c]))
  await assert.rejects(suivre(code), /Connexion requise/)
  await db.exec(`select set_config('test.uid', '${UID}', false)`)
  assert.equal((await suivre('AAAAAAAAAA'))[0].r, null)
  assert.equal(Number((await suivre(code))[0].r.numero), Number(commande.id))
})

test('comptes : réservé à l’administrateur, commandes conservées à la suppression', async () => {
  const CLIENT = '00000000-0000-0000-0000-000000000002'
  await db.exec(`insert into auth.users (id) values ('${CLIENT}')`)
  await db.exec(lire('../supabase/correctif-14-comptes.sql'))
  await db.query('update public.commandes set client_id = $1 where id = $2', [CLIENT, commande.id])
  const supprimer = id => en('authenticated', () => q('select public.supprimer_compte($1) as r', [id]))
  await assert.rejects(supprimer(CLIENT), /administrateur/)
  await db.exec(`update public.profils set role = 'admin' where id = '${UID}'`)
  await assert.rejects(supprimer(UID), /ne peut pas/)
  assert.equal((await supprimer(CLIENT))[0].r, true)
  assert.equal((await q('select client_id from public.commandes where id = $1', [commande.id]))[0].client_id, null)
})

test('achats : le statut de la commande avance, et la suppression garde une copie', async () => {
  await db.exec(lire('../supabase/correctif-15-achats.sql'))
  await db.exec(lire('../supabase/correctif-15-achats.sql'))
  const statut = async () => (await q('select statut from public.commandes where id = $1', [commande.id]))[0].statut
  await db.query(`update public.commandes set paiement = 'confirme', statut = 'nouvelle' where id = $1`, [commande.id])
  const acheter = etat => en('authenticated', () => db.query(`insert into public.achats (commande_id, produit_id, statut) values ($1, $2, $3)
    on conflict (commande_id, produit_id, taille, couleur) do update set statut = excluded.statut`, [commande.id, produit.id, etat]))
  await acheter('achete'); assert.equal(await statut(), 'preparation')
  await acheter('expedie'); assert.equal(await statut(), 'expedition')
  await acheter('a_acheter'); assert.equal(await statut(), 'expedition')
  assert.equal((await en('authenticated', () => q('select public.supprimer_commande($1) as r', [commande.id])))[0].r, true)
  const [s] = await q('select jsonb_array_length(achats) as a, jsonb_array_length(couts) as c from sauvegarde.commandes_supprimees')
  assert.deepEqual([s.a, s.c], [1, 1])
})
