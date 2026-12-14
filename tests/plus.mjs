// PostgreSQL integration tests with local Auth/Storage stubs, not a hosted Supabase test.
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import fs from "node:fs";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
process.on("uncaughtException", (err) => {
  console.error(
    err.message,
    err.where || "",
    err.query || "",
    err.stack
      ?.split("\n")
      .filter((x) => x.includes("v3-integration"))
      .join("\n") || "",
  );
  process.exit(1);
});
const db = new PGlite({ extensions: { pgcrypto } }),
  q = async (s, p = []) => (await db.query(s, p)).rows,
  run = (s) => db.exec(s);
await run(`create role anon;create role authenticated;create schema auth;create schema storage;create schema extensions;
create table auth.users(id uuid primary key,email text,email_confirmed_at timestamptz,raw_user_meta_data jsonb);
create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
grant usage on schema auth,storage to anon,authenticated;grant execute on function auth.uid() to anon,authenticated;
create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
create table storage.objects(id uuid default gen_random_uuid(),bucket_id text,name text);alter table storage.objects enable row level security;
grant select on storage.objects to anon,authenticated;`);
await run(fs.readFileSync("sql/base-v2.sql", "utf8"));
const users = Array.from({ length: 5 }, () => randomUUID()),
  [owner, admin, one, two, stranger] = users;
for (let i = 0; i < users.length; i++)
  await q("insert into auth.users values($1,$2,now(),'{}')", [
    users[i],
    `u${i}@example.test`,
  ]);
await q("insert into hm_admins(user_id,role) values($1,'owner'),($2,'admin')", [
  owner,
  admin,
]);
const as = async (id = null) => {
  await run("reset role");
  await q("select set_config('request.jwt.claim.sub',$1,false)", [id || ""]);
  await run("set role " + (id ? "authenticated" : "anon"));
};
await as(owner);
const players = [];
for (let i = 1; i <= 12; i++)
  players.push(
    (
      await q(
        "insert into hm_players(name,jersey,role,published) values($1,$2,'all_rounder',true) returning id",
        ["Player " + i, i],
      )
    )[0].id,
  );
await run("reset role");
await run(fs.readFileSync("sql/upgrade-v3-complete.sql", "utf8"));
await run(fs.readFileSync("sql/upgrade-v3-complete.sql", "utf8"));
for(let i=0;i<2;i++)await run(fs.readFileSync("sql/HM-Upgrade.sql","utf8"));
await q("insert into hm_player_accounts(player_id,user_id) values($1,$2)",[players[0],one]);
await as(owner);
const id=(await q("insert into hm_matches(opponent,starts_at,season,status,published) values('Test',now()+interval '1 day','2026','upcoming',true) returning id"))[0].id;
await as(one);
await q("insert into hm_rsvp values($1,$2,'Maybe')",[id,players[0]]);
await assert.rejects(q("insert into hm_rsvp values($1,$2,'Available')",[id,players[1]]));
await as(two);
assert.equal((await q("select * from hm_rsvp")).length,0);
await as(owner);
assert.equal((await q("select * from hm_rsvp")).length,1);
await q("delete from hm_matches where id=$1",[id]);
await q("delete from hm_players where id=$1",[players[2]]);
await as(two);
assert.equal((await q("select * from hm_bin")).length,0);
await assert.rejects(q("select hm_recover(gen_random_uuid())"));
await as(owner);
assert.equal((await q("select * from hm_bin")).length,2);
await q("select hm_recover(id) from hm_bin");
assert.equal((await q("select published from hm_matches where id=$1",[id]))[0].published,false);
assert.equal((await q("select count(*)::int as n from hm_bin"))[0].n,0);
console.log("Availability, isolation, bin, restore and rerun passed");
await db.close();
