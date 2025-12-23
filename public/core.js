const btn = document.getElementById("btn");
const dot = document.getElementById("dot");
const statusEl = document.getElementById("status");
const userCard = document.getElementById("userCard");
const countryCard = document.getElementById("countryCard");
const newsList = document.getElementById("newsList");

function esc(s) {
  return String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}



function skeletonCard(title) {
  return `
    <h3>${esc(title)}</h3>
    <div class="skeleton title"></div>
    <div class="skeleton line"></div>
    <div class="skeleton line"></div>
  `;
}

function renderUser(u) {
  return `
    <h3>User</h3>
    <div class="row">
      <img class="avatar" src="${esc(u.picture)}" alt="user" />
      <div>
        <div class="name">${esc(u.firstName)} ${esc(u.lastName)}</div>
        <div class="meta">${esc(u.gender)}, ${esc(u.age)} years</div>
        <div class="meta">${esc(u.city)}, ${esc(u.country)}</div>
      </div>
    </div>
    <div class="kv">
      <div class="k">DOB</div><div class="v">${esc(new Date(u.dob).toISOString().slice(0,10))}</div>
      <div class="k">Address</div><div class="v">${esc(u.fullAddress)}</div>
    </div>
  `;
}

function renderCountry(c, r) {
  const lang = (c.languages && c.languages.length) ? c.languages.join(", ") : "Not available";
  const cur = c.currency && c.currency.code ? c.currency.code : "Not available";
const rateText = r && r.base
  ? `1 ${esc(r.base)} = ${esc(r.USD ?? "-")} USD, 1 ${esc(r.base)} = ${esc(r.KZT ?? "-")} KZT`
  : "Not available";

  return `
    <h3>Country</h3>
    <div class="row">
      ${c.flag ? `<img class="flag" src="${esc(c.flag)}" alt="flag" />` : `<div class="flag"></div>`}
      <div>
        <div class="name">${esc(c.countryName)}</div>
        <div class="meta">Capital: ${esc(c.capital ?? "Not available")}</div>
        <div class="meta">Code: ${esc(c.alpha2Code ?? "-")}</div>
      </div>
    </div>

    <div class="kv">
      <div class="k">Languages</div><div class="v">${esc(lang)}</div>
      <div class="k">Currency</div><div class="v">${esc(cur)}</div>
      <div class="k">Rates</div><div class="v">${esc(rateText)}</div>
    </div>

    ${(!c.currency || !c.currency.code) ? `<div class="badge">Currency not returned by Countrylayer (plan limitation)</div>` : ``}
  `;
}

function renderNews(items, country) {
  if (!items.length) {
    return `<div class="badge">No news found for ${esc(country)}.</div>`;
  }

  return items.map(n => `
    <article class="newsCard">
      ${n.image ? `<img class="newsImg" src="${esc(n.image)}" alt="news" />` : `<div class="newsImg"></div>`}
      <div class="newsBody">
        <a class="newsTitle" href="${esc(n.url)}" target="_blank" rel="noreferrer">${esc(n.title)}</a>
        <div class="small">${esc(n.source || "")}</div>
        <div class="desc">${esc(n.description || "")}</div>
      </div>
    </article>
  `).join("");
}

btn.addEventListener("click", async () => {
  btn.disabled = true;
  userCard.innerHTML = skeletonCard("User");
  countryCard.innerHTML = skeletonCard("Country");
  newsList.innerHTML = "";

  try {
    const res = await fetch("/api/profile");
    const data = await res.json();
    if (!data.ok) throw new Error(data.error || "Request failed");


    userCard.innerHTML = renderUser(data.user);
    countryCard.innerHTML = renderCountry(data.country, data.rates);
    newsList.innerHTML = renderNews(Array.isArray(data.news) ? data.news : [], data.user.country);
  } catch (e) {
    userCard.innerHTML = `<h3>Error</h3><div class="badge">${esc(e.message)}</div>`;
    countryCard.innerHTML = "";
    newsList.innerHTML = "";
  } finally {
    btn.disabled = false;
  }
});
