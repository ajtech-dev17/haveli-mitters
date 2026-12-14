import {showClub} from "./club.js";
import {
  S,
  $,
  $$,
  t,
  e,
  n,
  local,
  flag,
  url,
  date,
  settings,
  shell,
  empty,
  head,
  metrics,
  dialog,
  all,
  page,
  safeImages,
  db,
  api,
  hydratePortraits,
  clearPortraits,
  refreshReadableStats,
  canSeeStats,
  toast,
} from "./core.js";
import { aggregate, overs, seasonSummary } from "./stats.js";
import { sessionIdentityChanged } from "./session-refresh.js";
import {
  buildPosterModel,
  drawPoster,
  canvasToBlob,
  shareText,
} from "./poster.js";

const main = $("#main");
const complete = () => S.matches.filter((m) => m.status === "completed");
const rows = (id, season = "") =>
  S.stats.filter(
    (s) =>
      s.player_id === id &&
      complete().some(
        (m) => m.id === s.match_id && (!season || m.season === season),
      ),
  );
const score = (m) =>
  m.team_runs == null ? "—" : m.team_runs + "/" + m.team_wickets;
const initials = (s) =>
  s
    .split(/\s+/)
    .slice(0, 2)
    .map((x) => x[0])
    .join("");
const button = (label, href) =>
  `<a class="btn" href="${href}">${t(label)} <span>→</span></a>`;
let timer;

export function photo(p) {
  return p._photo || (p.photo_url && url(p.photo_url))
    ? `<img src="${e(p._photo || url(p.photo_url))}" alt="${e(local(p, "name"))}" loading="lazy">`
    : `<span class="initials">${e(initials(local(p, "name")))}</span>`;
}

function playerCard(p) {
  const s = aggregate(rows(p.id));
  const bat = local(p, "batting_style");
  const bowl = local(p, "bowling_style");
  const styles = [bat, bowl].filter(Boolean).join(" · ");

  return `<article class="panel player feature">
    <div class="player-photo">
      ${photo(p)}
      <span class="jersey">#${e(p.jersey)}</span>
    </div>
    <div class="player-body">
      <div class="row between">
        <span class="label">${t(p.role)}</span>
        <span class="badge">${t(p.status)}</span>
      </div>
      <h3 style="margin-top:12px; margin-bottom:4px">${e(local(p, "name"))}</h3>
      ${styles ? `<p class="note" style="margin-bottom:0; font-size:12px">${e(styles)}</p>` : ""}
      ${
        canSeeStats(p.id)
          ? `<div class="numbers">
              <div><small>${t("Runs")}</small><strong>${n(s.runs)}</strong></div>
              <div><small>${t("Wickets")}</small><strong>${n(s.wickets)}</strong></div>
              <div><small>${t("Played")}</small><strong>${s.matches}</strong></div>
            </div>`
          : `<p class="restricted">${t("Private statistics")}</p>`
      }
      <button class="text-btn" data-player="${p.id}">${t("View profile")} →</button>
    </div>
  </article>`;
}

function matchCard(m) {
  return `<article class="panel feature"><div class="row between"><span class="label">${e(m.season)}</span><span class="badge ${e(m.result || "")}">${t(m.result || m.status)}</span></div><h3 style="margin-top:20px">${e(local(S.config, "brand_name"))} <span class="muted">vs</span><br>${e(local(m, "opponent"))}</h3><p class="note">${date(m.starts_at)} · ${e(local(m, "venue") || t("Venue to be confirmed"))}</p><div class="row between"><div class="result-score ltr">${score(m)}<small>${m.team_balls != null ? overs(m.team_balls) + " " + t("Overs") : t("To be announced")}</small></div>${m.status === "completed" ? `<button class="btn secondary" data-match="${m.id}">${t("Scorecard")} →</button>` : `<span class="badge">${t("Toss")} · ${m.toss_at ? date(m.toss_at) : "—"}</span>`}</div></article>`;
}

function bindCards() {
  $$("[data-player]").forEach(
    (b) => (b.onclick = () => profile(b.dataset.player)),
  );
  $$("[data-match]").forEach(
    (b) => (b.onclick = () => scorecard(b.dataset.match)),
  );
  safeImages();
}

export function profile(id) {
  const p = S.players.find((p) => p.id === id);
  if (!p) return;
  if (page !== "team" && p.photo_path && !p._photo) {
    const modal = $("#modal");
    hydratePortraits([p], player => {
      if (modal?.open && modal.dataset.playerId === player.id) {
        const placeholder = modal.querySelector(".player-photo .initials");
        if (placeholder) placeholder.outerHTML = photo(player);
      }
    });
  }
  $("#modal").dataset.playerId = p.id;
  if (!canSeeStats(id)) {
    dialog(
      local(p, "name"),
      `<div class="profile-intro"><div class="player-photo">${photo(p)}</div><p>#${p.jersey} · ${t(p.role)}</p><p>${t("Private statistics")}</p></div>`,
    );
    return;
  }
  const list = rows(id).sort(
    (a, b) =>
      new Date(S.matches.find((m) => m.id === b.match_id).starts_at) -
      new Date(S.matches.find((m) => m.id === a.match_id).starts_at),
  );
  const s = aggregate(list);
  dialog(
    local(p, "name"),
    `<div class="row"><div class="player-photo" style="width:90px;height:90px;border-radius:16px;overflow:hidden">${photo(p)}</div><div><span class="badge">#${p.jersey} · ${t(p.role)}</span><h2 style="margin:10px 0">${e(local(p, "name"))}</h2><p class="note">${e(local(p, "batting_style"))} · ${e(local(p, "bowling_style"))}</p></div></div>
 <p class="eyebrow" style="margin-top:28px">${t("Batting")} · ${t("Career")}</p><div class="grid cols4">${metrics(
   [
     ["Matches", s.matches],
     ["Innings", s.innings],
     ["Runs", s.runs],
     ["Average", n(s.average)],
     ["Strike rate", n(s.strike)],
     ["Highest score", s.highest + (s.highest_not_out ? "*" : "")],
     ["Fifties", s.fifties],
     ["Hundreds", s.hundreds],
     ["Fours", s.fours],
     ["Sixes", s.sixes],
     ["Ducks", s.ducks],
   ],
 )}</div>
 <p class="eyebrow" style="margin-top:28px">${t("Bowling")}</p><div class="grid cols4">${metrics(
   [
     ["Wickets", s.wickets],
     ["Overs", overs(s.bowling_balls)],
     ["Economy", n(s.economy)],
     ["Average", n(s.bowling_average)],
     ["Best figures", s.best ? s.best.wickets + "/" + s.best.conceded : "—"],
     ["3W hauls", s.three],
     ["5W hauls", s.five],
   ],
 )}</div>
 <p class="eyebrow" style="margin-top:28px">${t("Fielding")}</p><div class="grid cols3">${metrics(
   [
     ["Catches", s.catches],
     ["Run outs", s.run_outs],
     ["Stumpings", s.stumpings],
   ],
 )}</div>
 <p class="eyebrow" style="margin-top:28px">${t("Last five appearances")}</p><div class="row">${
   list
     .slice(0, 5)
     .map(
       (r) =>
         `<span class="form-badge" title="${e(
           local(
             S.matches.find((m) => m.id === r.match_id),
             "opponent",
           ),
         )}">${r.batted ? r.runs + (r.not_out ? "*" : "") : t("DNB")} · ${r.wickets}w</span>`,
     )
     .join("") || empty()
 }</div>`,
  );
  safeImages($("#modal"));
}

function scorecard(id) {
  const m = S.matches.find((m) => m.id === id);
  const list = S.stats.filter((s) => s.match_id === id);
  const d = dialog(
    t("Scorecard"),
    `<p class="label">${date(m.starts_at)} · ${e(local(m, "venue"))}</p><div class="grid cols2"><div class="metric"><small>${e(local(S.config, "brand_name"))}</small><strong class="ltr">${score(m)}</strong><small>${overs(m.team_balls || 0)} ${t("Overs")}</small></div><div class="metric"><small>${e(local(m, "opponent"))}</small><strong class="ltr">${m.opponent_runs ?? "—"}/${m.opponent_wickets ?? "—"}</strong><small>${overs(m.opponent_balls || 0)} ${t("Overs")}</small></div></div><p style="margin:20px 0" class="note">${e(local(m, "summary"))}</p>${m.result ? `<div class="poster-tools"><div class="row"><button class="btn" data-poster-download>${t("Download poster")}</button><button class="btn secondary" data-poster-share>${t("Share on WhatsApp")}</button></div><canvas class="poster-preview" data-poster-canvas aria-label="${t("Match poster preview")}"></canvas></div>` : ""}<p class="note">${t("Only permitted player figures are shown. Team totals may include restricted players.")}</p><div class="table-wrap"><table><thead><tr>${["Player", "Runs", "Balls", "Wickets", "Overs", "Conceded", "Catches", "Run outs", "Stumpings"].map((k) => "<th>" + t(k) + "</th>").join("")}</tr></thead><tbody>${list.map((r) => `<tr><td>${e(local(S.players.find((p) => p.id === r.player_id) || { name: "—" }, "name"))}</td><td>${r.batted ? r.runs + (r.not_out ? "*" : "") : t("DNB")}</td><td>${r.balls}</td><td>${r.wickets}</td><td>${overs(r.bowling_balls)}</td><td>${r.conceded}</td><td>${r.catches}</td><td>${r.run_outs}</td><td>${r.stumpings}</td></tr>`).join("") || '<tr><td colspan="9">' + t("No records yet") + "</td></tr>"}</tbody></table></div>`,
  );
  if (m.result) wirePoster(d, m);
}

function wirePoster(d, m) {
  const canvas = d.querySelector("[data-poster-canvas]");
  if (!canvas) return;
  const model = buildPosterModel({
    match: m,
    stats: S.stats,
    players: S.players,
    brand: local(S.config, "brand_name"),
    canSee: canSeeStats,
    nameOf: (p) => local(p, "name"),
    opponent: local(m, "opponent"),
    venue: local(m, "venue") || "",
    dateText: date(m.starts_at, true),
  });
  const logo = url(S.config.logo_url) || "";
  const ready = drawPoster(canvas, model, logo).catch(() => null);
  d.querySelector("[data-poster-download]").onclick = async () => {
    try {
      await ready;
      const blob = await canvasToBlob(canvas);
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "match-poster-" + (m.starts_at || "").slice(0, 10) + ".png";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    } catch {
      toast(t("Poster could not be created"), true);
    }
  };
  d.querySelector("[data-poster-share]").onclick = () =>
    window.open(
      "https://wa.me/?text=" +
        encodeURIComponent(
          shareText(model, new URL("matches.html", location.href).href),
        ),
      "_blank",
      "noopener",
    );
}

function home() {
  const next = S.matches
    .filter(
      (m) => m.status === "upcoming" && new Date(m.starts_at) > new Date(),
    )
    .sort((a, b) => new Date(a.starts_at) - new Date(b.starts_at))[0];
  const season =
    complete().sort((a, b) => new Date(b.starts_at) - new Date(a.starts_at))[0]
      ?.season || String(new Date().getFullYear());
  const leaders = S.players
    .filter((p) => canSeeStats(p.id))
    .map((p) => ({
      p,
      s: aggregate(rows(p.id, season)),
    }));
  main.innerHTML = `<section class="hero"><div class="wrap hero-grid"><div><p class="eyebrow">${t("One team. One standard.")}</p><h1>${e(local(S.config, "headline"))}</h1><p class="intro">${e(local(S.config, "subtitle"))}</p><div class="row">${flag("team") ? button("Playing XI", "team.html") : ""}${flag("matches") ? '<a class="btn secondary" href="matches.html">' + t("View matches") + " →</a>" : ""}</div><div class="hero-foot"><span><strong>${S.players.filter((p) => p.status === "active").length}</strong>${t("Players")}</span><span><strong>${complete().length}</strong>${t("Matches")}</span><span><strong>${complete().filter((m) => m.result === "won").length}</strong>${t("Won")}</span></div></div><div><div class="crest">${flag("orbit") ? '<i class="orbit"></i><i class="orbit o2"></i><i class="orbit o3"></i>' : ""}${url(S.config.logo_url) ? `<img src="${e(url(S.config.logo_url))}" alt="${e(local(S.config, "brand_name"))}" width="330" height="330" fetchpriority="high">` : ""}</div><p class="crest-note">${e(local(S.config, "brand_name"))} · ${e(season)}</p></div></div></section>
 <section class="wrap section"><div class="grid cols2"><article class="panel"><div class="row between"><p class="eyebrow">${t("Next fixture")}</p><span class="badge">${next ? e(next.season) : "HM"}</span></div>${next ? `<h2>vs ${e(local(next, "opponent"))}</h2><p class="note">${e(local(next, "venue"))} · ${date(next.starts_at)}<br>${t("Toss")} · ${date(next.toss_at)}</p>${flag("countdown") ? '<div class="countdown" id="countdown"></div>' : ""}` : `<h3>${t("No fixture announced")}</h3><p class="note">${t("The next match will appear here once confirmed.")}</p>`}</article>
 ${
   flag("leaders")
     ? `<article class="panel"><p class="eyebrow">${t("Season leaders")} · ${e(season)}</p><p class="note">${t("Among visible player statistics")}</p><div class="cap-grid">${[
         ["orange", "Orange Cap", "Top run scorer", "runs", "Runs"],
         ["purple", "Purple Cap", "Top wicket taker", "wickets", "Wickets"],
       ]
         .map(([tone, cap, label, k, unit]) => {
           const list = leaders
             .filter((a) => a.s[k] > 0)
             .sort((x, y) => y.s[k] - x.s[k])
             .slice(0, 3);
           return `<div class="cap-card ${tone}"><span class="cap-icon" aria-hidden="true">🧢</span><div class="cap-body"><span class="label">${t(cap)} · ${t(label)}</span>${
             list[0]
               ? `<h3>${e(local(list[0].p, "name"))}</h3><div class="result-score cap-score">${n(list[0].s[k])} <small>${t(unit)}</small></div>${
                   list.length > 1
                     ? `<ol class="cap-list">${list
                         .slice(1)
                         .map(
                           (a, i) =>
                             `<li><span>${i + 2}. ${e(local(a.p, "name"))}</span><b>${n(a.s[k])}</b></li>`,
                         )
                         .join("")}</ol>`
                     : ""
                 }`
               : `<h3>${t("Awaiting scorecards")}</h3>`
           }</div></div>`;
         })
         .join("")}</div></article>`
     : ""
 }</div></section>
 <section class="wrap section"><div class="section-title"><div><p class="eyebrow">${t("Clubhouse")}</p><h2>${t("Our team, connected.")}</h2></div></div><div class="grid cols3">${[
   ["team", "Playing XI", "Meet the Mitters.", "01"],
   ["moments", "Moments", "The moments we share.", "02"],
   ["social", "Social & media", "Stay in the loop.", "03"],
 ]
   .filter((x) => flag(x[0]))
   .map(
     ([key, label, sub, no]) =>
       `<a class="panel feature" href="${key}.html"><span class="label">${no} / ${t(label)}</span><h3 style="margin:28px 0 12px">${t(sub)}</h3><span class="text-btn">${t("Open link")} →</span></a>`,
   )
   .join("")}</div></section>`;
  if (next && flag("countdown")) {
    const update = () => {
      const v = Math.max(0, new Date(next.starts_at) - Date.now());
      $("#countdown").innerHTML = [
        ["Days", Math.floor(v / 864e5)],
        ["Hours", Math.floor(v / 36e5) % 24],
        ["Minutes", Math.floor(v / 6e4) % 60],
        ["Seconds", Math.floor(v / 1e3) % 60],
      ]
        .map(
          ([k, x]) =>
            `<div><strong>${String(x).padStart(2, "0")}</strong><small>${t(k)}</small></div>`,
        )
        .join("");
    };
    update();
    timer = setInterval(update, 1000);
  }
}

function squad(container) {
  container.innerHTML =
    `<section class="wrap section"><div class="toolbar"><input class="search" id="search" type="search" placeholder="${t("Search players")}" aria-label="${t("Search players")}"><select id="sort" aria-label="${t("Most runs")}"><option value="runs">${t("Most runs")}</option><option value="wickets">${t("Most wickets")}</option><option value="jersey">${t("Jersey number")}</option></select></div><div class="chips">${[
      ["all", "All"],
      ["batter", "Batters"],
      ["bowler", "Bowlers"],
      ["all_rounder", "All-rounders"],
      ["wicket_keeper", "Wicket keepers"],
    ]
      .map(
        ([k, v], i) =>
          `<button class="chip ${i === 0 ? "active" : ""}" data-role="${k}">${t(v)}</button>`,
      )
      .join("")}</div><div class="grid cols4" id="cards"></div></section>`;
  let role = "all";
  function draw() {
    const q = $("#search").value.toLowerCase(),
      sort = $("#sort").value;
    let list = S.players.filter(
      (p) =>
        (role === "all" ||
          (p.role || "").toLowerCase().replace(/[\s-]+/g, "_") === role) &&
        [p.name, p.name_ur, p.jersey].join(" ").toLowerCase().includes(q),
    );
    list.sort((a, b) =>
      sort === "jersey"
        ? a.jersey - b.jersey
        : aggregate(rows(b.id))[sort] - aggregate(rows(a.id))[sort],
    );
    $("#cards").innerHTML =
      list.map(playerCard).join("") ||
      empty(
        q ? "Nothing matches your search" : "No records yet",
        q ? "Try another search or filter." : undefined,
      );
    bindCards();
  }
  $("#search").oninput = draw;
  $("#sort").onchange = draw;
  $$("[data-role]").forEach(
    (b) =>
      (b.onclick = () => {
        role = b.dataset.role;
        $$("[data-role]").forEach((x) => x.classList.toggle("active", x === b));
        draw();
      }),
  );
  draw();
}

function matches() {
  main.innerHTML =
    head("Matches", "Fixtures & results.") +
    `<section class="wrap section"><div class="toolbar"><input id="search" type="search" placeholder="${t("Search matches")}" aria-label="${t("Search matches")}"><select id="status" aria-label="${t("Status")}">${["all", "upcoming", "completed", "abandoned"].map((s) => `<option value="${s}">${t(s === "all" ? "All" : s)}</option>`).join("")}</select></div><div class="grid cols2" id="cards"></div></section>`;
  function draw() {
    const q = $("#search").value.toLowerCase(),
      status = $("#status").value;
    const list = S.matches
      .filter(
        (m) =>
          (status === "all" || m.status === status) &&
          [m.opponent, m.opponent_ur, m.venue, m.venue_ur, m.season]
            .join(" ")
            .toLowerCase()
            .includes(q),
      )
      .sort((a, b) => new Date(b.starts_at) - new Date(a.starts_at));
    $("#cards").innerHTML =
      list.map(matchCard).join("") ||
      empty(q ? "Nothing matches your search" : "No records yet");
    bindCards();
  }
  $("#search").oninput = draw;
  $("#status").onchange = draw;
  draw();
}

function stats() {
  const seasons = [...new Set(complete().map((m) => m.season))]
    .sort()
    .reverse();
  main.innerHTML =
    head("Stats", "Season & career.") +
    `<section class="wrap section"><div class="toolbar"><select id="season" aria-label="${t("Season")}"><option value="">${t("Career")}</option>${seasons.map((s) => `<option>${e(s)}</option>`).join("")}</select><input id="search" type="search" placeholder="${t("Search players")}" aria-label="${t("Search players")}"></div><div class="grid wide-stat" id="summary"></div><div class="section-title" style="margin-top:38px"><h2>${t("Players")}</h2></div><div class="table-wrap"><table><thead><tr>${["Player", "Played", "Runs", "Average", "Strike rate", "Wickets", "Economy", "Catches"].map((k) => "<th>" + t(k) + "</th>").join("")}</tr></thead><tbody id="leaderboard"></tbody></table></div></section>`;
  function draw() {
    const season = $("#season").value,
      q = $("#search").value.toLowerCase(),
      sum = seasonSummary(
        S.matches.filter((m) => !season || m.season === season),
      );
    $("#summary").innerHTML = metrics([
      ["Played", sum.played],
      ["Won", sum.won],
      ["Lost", sum.lost],
      ["Tied", sum.tied],
      ["No result", sum.no_result],
      ["Highest total", sum.highest],
      ["Lowest total", sum.lowest],
    ]);
    const list = S.players
      .filter((p) => canSeeStats(p.id))
      .filter((p) =>
        [p.name, p.name_ur, p.jersey].join(" ").toLowerCase().includes(q),
      )
      .map((p) => ({ p, s: aggregate(rows(p.id, season)) }))
      .sort((a, b) => b.s.runs - a.s.runs);
    $("#leaderboard").innerHTML =
      list
        .map(
          ({ p, s }) =>
            `<tr><td><button class="text-btn" data-player="${p.id}">${e(local(p, "name"))}</button></td><td>${s.matches}</td><td>${s.runs}</td><td>${n(s.average)}</td><td>${n(s.strike)}</td><td>${s.wickets}</td><td>${n(s.economy)}</td><td>${s.catches}</td></tr>`,
        )
        .join("") ||
      '<tr><td colspan="8">' + t("No records yet") + "</td></tr>";
    bindCards();
  }
  $("#season").onchange = draw;
  $("#search").oninput = draw;
  draw();
}

function moments() {
  const media = S.media.filter((m) => m.kind === "moment"),
    categories = [...new Set(media.map((m) => m.category))];
  main.innerHTML =
    head("Moments", "The moments we share.") +
    `<section class="wrap section"><div class="toolbar"><input id="search" type="search" placeholder="${t("Search moments")}" aria-label="${t("Search moments")}"><select id="category" aria-label="${t("Category")}"><option value="">${t("All")}</option>${categories.map((c) => `<option value="${e(c)}">${e(t(c))}</option>`).join("")}</select></div><div class="grid cols3" id="cards"></div></section>`;
  function draw() {
    const q = $("#search").value.toLowerCase(),
      cat = $("#category").value;
    const list = media.filter(
      (m) =>
        (!cat || m.category === cat) &&
        [m.title, m.title_ur, m.description]
          .join(" ")
          .toLowerCase()
          .includes(q),
    );
    $("#cards").innerHTML =
      list
        .map(
          (m) =>
            `<button class="panel feature media-card" style="text-align:start;color:var(--text);cursor:pointer" data-moment="${m.id}"><img class="media-image" src="${e(url(m.url))}" alt="${e(local(m, "title"))}" loading="lazy"><span class="badge">${e(t(m.category))}</span><h3 style="margin-top:12px">${e(local(m, "title"))}</h3><p class="note">${e(local(m, "description"))}</p></button>`,
        )
        .join("") ||
      empty(q ? "Nothing matches your search" : "No records yet");
    $$("[data-moment]").forEach(
      (b) =>
        (b.onclick = () => {
          const m = media.find((x) => x.id === b.dataset.moment);
          dialog(
            local(m, "title"),
            `<img style="width:100%;max-height:65vh;object-fit:contain" src="${e(url(m.url))}" alt="${e(local(m, "title"))}"><p class="note">${e(local(m, "description"))}</p>`,
          );
        }),
    );
    safeImages();
  }
  $("#search").oninput = draw;
  $("#category").onchange = draw;
  draw();
}

export function videoMarkup(value) {
  const safe = url(value);
  if (!safe) return "";
  const u = new URL(safe);
  let id = "";
  if (u.hostname === "youtu.be") id = u.pathname.slice(1);
  if (["www.youtube.com", "youtube.com", "m.youtube.com"].includes(u.hostname))
    id =
      u.searchParams.get("v") ||
      u.pathname.match(/\/(?:shorts|embed)\/([^/]+)/)?.[1] ||
      "";
  if (/^[A-Za-z0-9_-]{11}$/.test(id))
    return `<iframe src="https://www.youtube-nocookie.com/embed/${id}" title="${t("Video")}" loading="lazy" allow="fullscreen; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`;
  if (/\.(mp4|webm)$/i.test(u.pathname))
    return `<video src="${e(safe)}" controls preload="none" playsinline></video>`;
  return `<a class="btn secondary" href="${e(safe)}" target="_blank" rel="noopener noreferrer">${t("Watch")} →</a>`;
}

function social() {
  main.innerHTML =
    head("Social & media", "Stay in the loop.") +
    `<section class="wrap section"><div class="toolbar"><input type="search" id="search" placeholder="${t("Search media")}" aria-label="${t("Search media")}"></div><div id="media"></div></section>`;
  function draw() {
    const q = $("#search").value.toLowerCase();
    $("#media").innerHTML = [
      ["social", "sociallinks", "Follow the team"],
      ["audio", "audio", "Audio playlist"],
      ["video", "video", "Videos"],
    ]
      .filter((x) => flag(x[1]))
      .map(([kind, _, title]) => {
        const list = S.media.filter(
          (m) =>
            m.kind === kind &&
            [m.title, m.title_ur, m.description]
              .join(" ")
              .toLowerCase()
              .includes(q),
        );
        return `<div class="section"><h2>${t(title)}</h2><div class="grid cols3">${list.map((m) => `<article class="panel media-card">${m.thumbnail_url ? `<img class="media-image" loading="lazy" src="${e(url(m.thumbnail_url))}" alt="">` : ""}<h3>${e(local(m, "title"))}</h3><p class="note">${e(local(m, "description"))}</p>${kind === "audio" ? `<audio src="${e(url(m.url))}" controls preload="none"></audio>` : kind === "video" ? videoMarkup(m.url) : `<a class="btn secondary" href="${e(url(m.url))}" rel="noopener noreferrer" target="_blank">${t("Open link")} →</a>`}</article>`).join("") || empty()}</div></div>`;
      })
      .join("");
    safeImages();
    $$("audio,video").forEach(
      (el) =>
        (el.onplay = () =>
          $$("audio,video")
            .filter((x) => x !== el)
            .forEach((x) => x.pause())),
    );
  }
  $("#search").oninput = draw;
  draw();
}

function locationPage() {
  main.innerHTML =
    head("Location", "Our home. Our next stop.") +
    `<section class="wrap section"><div class="grid cols2"><article class="panel"><p class="eyebrow">${t("Team office · Haveli")}</p><div class="map-box"><div class="center"><h3>${e(local(S.config, "office_address") || t("Location is not configured yet."))}</h3>${url(S.config.office_map_url) ? `<a class="btn" href="${e(url(S.config.office_map_url))}" target="_blank" rel="noopener noreferrer">${t("Open in Maps")} →</a>` : ""}</div></div></article>${flag("live_location") ? '<article class="panel" id="live-location"></article>' : ""}</div></section>`;
  function draw() {
    const el = $("#live-location");
    if (!el) return;
    const loc = S.locations.find((l) => new Date(l.expires_at) > new Date());
    el.innerHTML = `<p class="eyebrow">${t("Current team location")}</p>${loc ? `<h3>${e(loc.label)}</h3><p class="note">${t("Updated")}: ${date(loc.updated_at)}<br>${t("Shared until")}: ${date(loc.expires_at)}</p><a class="btn" href="https://www.google.com/maps/search/?api=1&query=${loc.latitude},${loc.longitude}" target="_blank" rel="noopener noreferrer">${t("Open in Maps")} →</a>` : empty("No location shared", "Location sharing has ended.")}`;
  }
  draw();
  timer = setInterval(async () => {
    try {
      S.locations = await all("location", true);
    } catch {}
    draw();
  }, 30000);
}

async function init() {
  await settings();
  shell();
  if (S.loadError) {
    main.innerHTML = '<div class="wrap error-banner">' + t("Team updates are temporarily unavailable. Please try again.") + '</div>';
    return;
  }
  if ((page !== "home" && !flag(page)) || S.config.flags.maintenance) {
    main.innerHTML =
      head("Home", "Page unavailable") +
      `<div class="wrap">${empty("Page unavailable", "This page is currently turned off by the team.")}<p class="center" style="margin-top:20px"><a class="btn secondary" href="index.html">${t("Back home")}</a></p></div>`;
    return;
  }
  try {
    const needStats = ["home", "stats", "matches", "team"].includes(
      page,
    );
    [S.players, S.matches, S.stats, S.media, S.locations] = await Promise.all([
      needStats ? all("players", true) : [],
      needStats ? all("matches", true) : [],
      needStats ? all("stats") : [],
      ["moments", "social"].includes(page) ? all("media", true) : [],
      page === "location" ? all("location", true) : [],
      needStats ? refreshReadableStats() : null,
    ]);

    S.stats = S.stats.filter(
      (s) =>
        S.matches.some((m) => m.id === s.match_id && m.published) &&
        S.players.some((p) => p.id === s.player_id && p.published),
    );
    S.media.sort((a, b) => a.sort_order - b.sort_order);
    (
      ({
        home,
        club: () => showClub(main),
        team,
        matches,
        stats,
        moments,
        social,
        location: locationPage,
      })[page] || home
    )();
    safeImages();
    if (page === "team") {
      hydratePortraits(S.players.filter(p => p.status === "active" && p.inSquad), updatePortrait);
    }
    if (page === "home" && flag("live"))
      main.insertAdjacentHTML(
        "afterbegin",
        `<div class="wrap live-entry"><a href="live.html" class="live-pill"><span class="pulse-dot"></span>${t("Live match")} →</a></div>`,
      );
    if (S.loadError)
      main.insertAdjacentHTML(
        "afterbegin",
        `<div class="wrap error-banner">${t("Team updates are temporarily unavailable. Please try again.")}</div>`,
      );
  } catch {
    main.innerHTML = `<div class="wrap page-head">${empty("Team updates are temporarily unavailable. Please try again.", "")}</div>`;
  }
}
window.addEventListener("pagehide", () => clearInterval(timer));
if (page !== "player") init();

/* =========================================================
   OUR TEAM PAGE — POSTER LAYOUT (CAPTAIN LEFT + GRID RIGHT)
   ========================================================= */
function updatePortrait(player) {
  const card = main.querySelector('[data-player="' + CSS.escape(player.id) + '"]');
  const placeholder = card?.querySelector(".hm-xi-photo svg");
  if (placeholder) placeholder.outerHTML = photo(player);
  const thumbnail = main.querySelector('#cards [data-player="' + CSS.escape(player.id) + '"]')
    ?.closest("article")?.querySelector(".player-photo .initials");
  if (thumbnail) thumbnail.outerHTML = photo(player);
}

function team() {
  const ur = document.documentElement.lang === 'ur';
  const list = S.players.filter(p => p.status === 'active' && p.inSquad !== false)
    .sort((a,b) => a.display_order-b.display_order || a.jersey-b.jersey);
  const xi = S.config.lineup;
  const captain = list.find(p => p.leadership === 'captain');
  const others = list.filter(p => p !== captain);
  const card = (p, featured=false) => {
    const name = e(local(p,'name'));
    const image = p._photo || url(p.photo_url || '');
    const role = e(t(p.role));
    const portrait = image ? photo(p) : '<svg viewBox="0 0 100 120" aria-hidden="true"><circle cx="50" cy="31" r="25"/><path d="M4 120a46 46 0 0 1 92 0Z"/></svg>';
    return `<button class="hm-xi-card ${featured?'hm-xi-captain':''}" data-player="${e(p.id)}">
      <span class="hm-xi-photo">${portrait}${featured?'':'<span class="hm-xi-jersey">#'+e(p.jersey)+'</span>'}</span>
      <span class="hm-xi-tags"><span class="hm-xi-tag">${featured?(ur?'کپتان':'♛ CAPTAIN'):e(initials(p.name))}</span>
      ${featured?'<span class="hm-xi-tag">#'+e(p.jersey)+'</span>':'<span title="'+role+'" class="hm-xi-role">'+e(p.role.slice(0,2).toUpperCase())+'</span>'}</span>
      ${featured?`<span class="hm-xi-nameplate">${url(S.config.logo_url)?`<img src="${e(url(S.config.logo_url))}" alt="">`:""}<span><strong>${name}</strong><small>${role}</small></span></span>`:`<span class="hm-xi-name">${name}</span>`}
      ${p.leadership==='vice_captain'?'<span class="hm-xi-vc">VC</span>':''}</button>`;
  };
  const toss = ur && xi?.tossUr || xi?.toss;
  main.innerHTML = `<section class="hm-xi"><div class="hm-xi-head"><div>
    <div class="hm-xi-kicker">${ur?'میچ کی ٹیم':'OFFICIAL MATCHDAY LINEUP'}</div>
    <h1>${e(local(S.config,'brand_name'))} — ${list.length===11?(ur?'پلیئنگ الیون':'Playing XI'):t('Squad')}</h1></div>
    <div class="hm-xi-actions"><button id="print-xi">${ur?'پوسٹر':'XI Poster'}</button><button id="all-players">${ur?'تمام کھلاڑی':'All Players'} (${S.players.length})</button></div></div>
    ${list.length?`<div class="hm-xi-board" ${captain?'':'style="grid-template-columns:1fr"'}>${captain?card(captain,true):''}<div class="hm-xi-grid">${others.map(p=>card(p)).join('')}${toss?`<div class="hm-xi-toss">${e(toss)}</div>`:''}</div></div>`:empty()}</section>`;
  $('#print-xi').onclick=()=>window.print();
  const toggle = $("#all-players");
  toggle.hidden = !flag("squad");
  toggle.setAttribute("aria-expanded","false");
  const roster = document.createElement("div");
  roster.id = "team-roster";
  roster.hidden = true;
  main.append(roster);
  toggle.onclick = () => {
    roster.hidden = !roster.hidden;
    toggle.setAttribute("aria-expanded",String(!roster.hidden));
    if (roster.hidden) return;
    if (!roster.childElementCount) {
      squad(roster);
      hydratePortraits(S.players.filter(p => !p.inSquad || p.status !== "active"), updatePortrait);
    }
    roster.scrollIntoView({block:"start"});
  };
  bindCards();
}
let policyTimer;
if (db() && page !== "player") {
  let stamp = null;
  let checking = false;
  const check = async () => {
    if (document.hidden || checking) return;
    checking = true;
    try {
      const next = await api(db().rpc("hm_policy_stamp"));
      if (stamp !== null && stamp !== next) {
        clearPortraits();
        S.players = [];
        S.stats = [];
        const d = $("#modal");
        if (d?.open) d.close();
        if (d) d.innerHTML = "";
        main.replaceChildren();
        location.reload();
      }
      stamp = next;
    } catch {
      // Keep the current form usable during brief network failures.
    } finally {
      checking = false;
    }
  };
  check();
  policyTimer = setInterval(check, 5000);
  document.addEventListener("visibilitychange", check);
  window.addEventListener("online", check);
  const identityChanged = sessionIdentityChanged();
  let authReloadQueued = false;
  db().auth.onAuthStateChange((event, session) => {
    if (identityChanged(event, session) && !authReloadQueued) {
      authReloadQueued = true;
      clearPortraits();
      S.players = [];
      S.stats = [];
      const modal = $("#modal");
      if (modal?.open) modal.close();
      if (modal) modal.innerHTML = "";
      main.innerHTML = "";
      setTimeout(() => location.reload(), 0);
    }
  });
  window.addEventListener("pagehide", () => clearInterval(policyTimer));
}
