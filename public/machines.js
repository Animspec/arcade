const letters = {
  A: [126, 255, 231, 231, 255, 255, 231, 231, 231],
  R: [254, 255, 231, 231, 254, 252, 238, 231, 231],
  C: [126, 255, 231, 224, 224, 224, 231, 255, 126],
  D: [252, 254, 231, 231, 231, 231, 231, 254, 252],
  E: [255, 255, 224, 224, 254, 254, 224, 255, 255],
};
export function logo() {
  let path = "";
  Array.from("ARCADE").forEach((l, i) =>
    letters[l].forEach((row, y) => {
      for (let j = 0; j < 8; j++)
        if (row & (128 >> j))
          path += "M" + (i * 9 + j + 1) + " " + (y + 1) + "h1v1h-1z";
    }),
  );
  return `<svg aria-label="Arcade" role="img" viewBox="0 0 55 13" shape-rendering="crispEdges">
 <defs><linearGradient id="title" x2="0" y2="1">
 ${["#fffee0", "#ffe570", "#ffd05a", "#ffae42", "#ff9341", "#ff7850", "#ff5a63", "#ff4777", "#ff3e83"].map((c, i) => '<stop offset="' + i / 9 + '" stop-color="' + c + '"/><stop offset="' + (i + 1) / 9 + '" stop-color="' + c + '"/>').join("")}
 </linearGradient><path id="face" d="${path}"/></defs>
 <use href="#face" y="1.6" fill="#491353" stroke="#260939" stroke-width=".7"/><use href="#face" y=".85" fill="#a61c69"/>
 <use href="#face" fill="url(#title)"/></svg>`;
}
const themes = {
  metro: ["#ffb490", "#ff4467", "#9d2256", "#421538", "#ff8e85"],
  sky: ["#ceffff", "#31d9ff", "#186dbc", "#112b62", "#6ef6ff"],
  midnight: ["#f6baff", "#a85aff", "#45228a", "#280b52", "#dd8bff"],
  bloom: ["#ffadff", "#c953ff", "#752f9d", "#331853", "#ecadff"],
  relay: ["#fff482", "#ff9945", "#a54824", "#4d1d29", "#ffde4a"],
  save: ["#7daaff", "#3d62ff", "#242289", "#101442", "#a8eeff"],
  round: ["#ff836c", "#f83650", "#8c1d45", "#3c112b", "#ffdfa0"],
  home: ["#66ffcd", "#00bfa2", "#086069", "#092e37", "#baffa1"],
};
const stripe = (x, y, w, color) =>
  `<path fill="${color}" d="M${x} ${y}h${w}l-8 10h-${w}z"/>`;
function machine(name, featured) {
  const id = featured ? "new-" + name : name;
  const [light, edge, body, dark] =
    featured && name === "metro"
      ? ["#a8ffde", "#1cedb1", "#087c80", "#053938"]
      : themes[name];
  const gradient = (name, colors) =>
    `<linearGradient id="${name + id}" x2="0" y2="1">${colors.map((color, i) => `<stop offset="${i / (colors.length - 1)}" stop-color="${color}"/>`).join("")}</linearGradient>`;
  const screw = (x, y) =>
    `<circle cx="${x}" cy="${y}" r="2.5" fill="#090922"/><path d="M${x - 1.2} ${y - 1}h2.4" stroke="#a8a7ce"/>`;
  const mirror = (part) =>
    part + '<g transform="translate(320) scale(-1 1)">' + part + "</g>";
  const key = (x, y, c, l, d) =>
    `<g transform="translate(${x},${y})"><ellipse rx="17" ry="10" fill="#09071c"/><ellipse cy="-2" rx="14" ry="9" fill="${d}"/><ellipse cy="-6" rx="13" ry="7" fill="${c}"/><path stroke="${l}" stroke-width="2.5" d="M-10 -8q6 -6 17 -3"/></g>`;
  return `<svg class="shell" viewBox="0 0 320 462" aria-hidden="true"><defs>
 ${gradient("frame", [light, edge, body, edge, dark])}${gradient("bezel", [body, dark, "#0c0a1e", "#14102d", dark])}${gradient("tray", ["#130f29", body, "#302448"])}
 <radialGradient id="ball${id}" cx=".33" cy=".26" r=".74"><stop stop-color="#ffaca6"/><stop offset=".35" stop-color="#ff3c56"/><stop offset=".78" stop-color="#bc123a"/><stop offset="1" stop-color="#630c35"/></radialGradient></defs>
 <path fill="#0b071a" stroke="#070617" stroke-width="6" d="M20 4H300L310 14V84L301 100V304L317 354V372L300 390V444L289 457H31L20 444V390L3 372V354L19 304V100L10 84V14Z"/>
 <path fill="url(#frame${id})" d="M21 4H299L310 15V83L301 99V322H19V99L10 83V15Z"/>
 <path fill="none" stroke="${light}" stroke-width="3" d="M11 81V15L21 5H299L309 15V81M20 100V312M300 100V312"/>
 <path fill="url(#bezel${id})" d="M26 76H294V318H26Z"/>
 <path fill="#0c081f" stroke="${light}" stroke-width="2" d="M19 19L25 13H295L301 19V76L297 80H23L19 76Z"/>
 <path d="M14 84H306L296 96H24Z" fill="#050516"/><path stroke="${edge}" stroke-width="3" d="M17 85H303"/>
 <rect x="33" y="104" width="254" height="174" rx="13" fill="#08071b" stroke="${body}" stroke-width="3"/>
 ${mirror(screw(29, 23) + screw(29, 70) + screw(32, 290) + '<path stroke="' + edge + '" stroke-width="2" d="M25 108v163"/>' + Array.from({ length: 5 }, (_, i) => '<path stroke="#080718" stroke-width="4" d="M' + (51 + i * 6) + ' 286l-3 11"/>').join(""))}
 <path d="M19 308H301L317 354V370H3V354Z" fill="url(#tray${id})" stroke="${edge}" stroke-width="3"/>
 ${mirror('<path d="M21 311L7 353" stroke="' + light + '" stroke-width="3"/><path d="M30 312l-11 39M35 312l-11 39" stroke="' + edge + '" stroke-width="2"/>')}
 <path d="M3 355H317V371H3Z" fill="${dark}"/><path stroke="${light}" stroke-width="3" d="M4 355H316"/>
 <path d="M6 372H314L301 390V445L290 456H30L19 445V390Z" fill="url(#frame${id})"/>
 <path d="M13 374H307L295 390V442L286 450H34L25 442V390Z" fill="${dark}"/>
 <path fill="#0b081d" d="M12 373H308L296 385H24Z"/>
 ${mirror(screw(35, 395) + screw(35, 439) + stripe(49, 410, 5, body) + stripe(56, 410, 5, edge) + stripe(63, 410, 5, light))}
 <ellipse cx="85" cy="338" rx="25" ry="10" fill="#0a071c"/><ellipse cx="85" cy="334" rx="18" ry="8" fill="#504273"/><ellipse cx="85" cy="333" rx="15" ry="6" fill="#14132f"/>
 <path d="M80 333V304H90V333" fill="#0b081b"/><path stroke="#d5d1ed" stroke-width="3" d="M84 331V306"/>
 <circle cx="85" cy="306" r="17" fill="url(#ball${id})" stroke="#170c27" stroke-width="2"/><ellipse cx="80" cy="299" rx="5" ry="3" fill="#ffe6d9" transform="rotate(-27 80 299)"/>
 ${key(178, 339, "#ff3655", "#ffb0a2", "#932143")}${key(217, 332, "#ffc245", "#fff5a3", "#ab541e")}${key(256, 336, "#3beaea", "#d1fff9", "#146891")}
 </svg>`;
}
const decor = {
  metro:
    '<path fill="#ff606b" d="M1 5h24v15l-12 11L1 20Z"/><path fill="#ffe28f" d="M5 9h16v4H5zm4 7h8v4H9z"/>',
  sky: '<path fill="#ffc346" d="M0 8H26V26H0Z"/><path stroke="#f06b34" stroke-width="3" fill="#fffac4" d="M0 8L13 19L26 8"/>',
  midnight:
    '<path fill="#fff794" d="M13 0l3 12 10 5-10 4-3 13-3-13-10-4 10-5Z"/>',
  bloom:
    '<path fill="#f563ff" d="M13 1L24 15L13 32L2 15Z"/><path fill="#fffabb" d="M13 5L12 15H5ZM13 15H21L13 27Z"/>',
  relay:
    '<path fill="#ffcc47" d="M2 3H5V31H2Z"/><path fill="#fffabb" d="M5 4H25V19H5Z"/><path fill="#401945" d="M5 4H10V9H15V4H20V9H25V14H20V19H15V14H10V19H5V14H10V9H5ZM15 9V14H20V9Z"/>',
  save: '<path fill="#b4ebff" d="M14 0v4h3v15h-3v6h-2v-6H9V4h3V0z"/><path fill="#5888f7" d="M14 5h2v14h-2z"/><path fill="#ffb050" d="M5 19h16v3h-6v10h-4V22H5z"/>',
  round:
    '<path fill="#ffb245" d="M16 0L1 18h9L3 33l21-21h-9L23 0Z"/><path fill="#fff998" d="M16 1L3 16h10l-3 6 10-9h-8L20 1Z"/>',
  home: '<path fill="#73ffc0" d="M10 3h5v5h-5zm2 5h2v5h-2zM3 12h20v3h3v13H0V15h3z"/><path fill="#0c3132" d="M4 17h18v8H4z"/><path fill="#ceffaf" d="M7 19h3v4H7zm9 0h3v4h-3z"/>',
};
export function cabinet(f, { featured = false } = {}) {
  const href = featured ? "enhanced/#" + f.id + "/play" : f.href;
  const poster = (featured ? "floor/" : "films/") + f.id + ".png";
  const movie = (featured ? "enhanced/" : "films/") + f.id + ".mp4";
  const action =
    featured || (f.game && f.id !== "midnight")
      ? "Play game"
      : f.id === "midnight"
        ? "Mix demo"
        : "Play story";
  const icon = '<svg viewBox="0 0 26 34">' + decor[f.id] + "</svg>";
  return `<a class="cab ${f.id}" href="${href}" aria-label="${action} — ${f.title}${featured ? " enhanced" : ""}">
 ${machine(f.id, featured)}
 <div class="marquee">${icon}<strong>${f.title}</strong>${icon}</div>
 <div class="display"><img width="240" height="160" alt="" src="${poster}"><video playsinline muted loop preload="none" aria-hidden="true" poster="${poster}" src="${movie}"></video></div>
 <span class="genre">${f.genre}</span><span class="start"><b aria-hidden="true"></b> ${action}</span>
 </a>`;
}
