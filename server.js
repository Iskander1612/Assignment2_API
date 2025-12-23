const express = require("express");
const path = require("path");
require("dotenv").config();
const axios = require("axios");

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "index.html"));
});

app.get("/api/profile", async (req, res) => {
  try {
    const ru = await axios.get("https://randomuser.me/api/?nat=us,gb,fr,de,es,it,ca,au,nz");
    const u = ru.data.results?.[0];
    if (!u) return res.status(500).json({ ok: false, error: "RandomUser returned empty result" });

    const user = {
      firstName: u.name.first,
      lastName: u.name.last,
      gender: u.gender,
      age: u.dob.age,
      dob: u.dob.date,
      picture: u.picture.large,
      city: u.location.city,
      country: u.location.country,
      fullAddress: `${u.location.street.number} ${u.location.street.name}, ${u.location.city}, ${u.location.state}, ${u.location.country}, ${u.location.postcode}`
    };

    const countryKey = process.env.COUNTRYLAYER_KEY;
    if (!countryKey) return res.status(500).json({ ok: false, error: "COUNTRYLAYER_KEY missing in .env" });

    const countryName = encodeURIComponent(user.country);

    const cl = await axios.get(`https://api.countrylayer.com/v2/name/${countryName}`, {
      params: {
        access_key: countryKey,
        fullText: true
      }
    });

    const c0 = Array.isArray(cl.data) ? cl.data[0] : cl.data;

    const country = {
      countryName: typeof c0?.name === "string" ? c0.name : user.country,
      capital: typeof c0?.capital === "string" ? c0.capital : null,
      languages: Array.isArray(c0?.languages)
        ? c0.languages.map(l => (l && typeof l.name === "string" ? l.name : null)).filter(Boolean)
        : [],
      currency: Array.isArray(c0?.currencies) && c0.currencies[0]
        ? {
            code: c0.currencies[0].code || null,
            name: c0.currencies[0].name || null,
            symbol: c0.currencies[0].symbol || null
          }
        : null,
      flag: typeof c0?.flag === "string" ? c0.flag : null,
      alpha2Code: typeof c0?.alpha2Code === "string" ? c0.alpha2Code : null
    };

    if (!country.currency?.code || !country.flag || country.languages.length === 0) {
      try {
        let rcUrl = null;
        if (country.alpha2Code) {
          rcUrl = `https://restcountries.com/v3.1/alpha/${encodeURIComponent(country.alpha2Code)}`;
        } else {
          rcUrl = `https://restcountries.com/v3.1/name/${encodeURIComponent(user.country)}?fullText=true`;
        }

        const rc = await axios.get(rcUrl);
        const r0 = Array.isArray(rc.data) ? rc.data[0] : rc.data;

        if (!country.countryName && r0?.name?.common) country.countryName = r0.name.common;

        if (!country.capital && Array.isArray(r0?.capital) && r0.capital[0]) country.capital = r0.capital[0];

        if (country.languages.length === 0 && r0?.languages && typeof r0.languages === "object") {
          country.languages = Object.values(r0.languages).filter(Boolean);
        }

        if (!country.flag && r0?.flags) {
          country.flag = r0.flags.svg || r0.flags.png || null;
        }

        if (!country.currency?.code && r0?.currencies && typeof r0.currencies === "object") {
          const codes = Object.keys(r0.currencies);
          const code = codes[0] || null;
          if (code) {
            country.currency = {
              code,
              name: r0.currencies[code]?.name || null,
              symbol: r0.currencies[code]?.symbol || null
            };
          }
        }
      } catch (_) {
      }
    }
    const curCode = country.currency?.code || null;
    let rates = null;

    if (curCode) {
      const url = process.env.EXCHANGERATE_KEY
        ? `https://v6.exchangerate-api.com/v6/${process.env.EXCHANGERATE_KEY}/latest/${encodeURIComponent(curCode)}`
        : `https://open.er-api.com/v6/latest/${encodeURIComponent(curCode)}`;

      const ex = await axios.get(url);
      const map = ex.data?.conversion_rates || ex.data?.rates || null;

      rates = {
        base: curCode,
        USD: map?.USD ?? null,
        KZT: map?.KZT ?? null
      };
    }

    const newsKey = process.env.NEWSAPI_KEY;
    let news = [];
    if (newsKey) {
      try {
        const newsRes = await axios.get("https://newsapi.org/v2/everything", {
          params: {
            q: user.country,
            language: "en",
            pageSize: 5,
            sortBy: "publishedAt",
            apiKey: newsKey
          }
        });

        const articles = Array.isArray(newsRes.data?.articles) ? newsRes.data.articles : [];
        news = articles.slice(0, 5).map(a => ({
          title: a.title || "",
          description: a.description || "",
          url: a.url || "",
          image: a.urlToImage || "",
          source: a.source?.name || ""
        }));
      } catch (_) {
        news = [];
      }
    }

    res.json({ ok: true, user, country, rates, news });
  } catch (e) {
    res.status(500).json({ ok: false, error: "Profile build failed" });
  }
});

app.listen(PORT, () => {
  console.log(`Server running: http://localhost:${PORT}`);
});