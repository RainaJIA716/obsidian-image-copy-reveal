"use strict";

const { Plugin, PluginSettingTab, Setting, Modal, Notice, Menu, Platform, setIcon, setTooltip, FileSystemAdapter } = require("obsidian");

const MARK = "imageCopyRevealAdded";
// Set on toolbars that got the mobile "more" button; styles.css hides the
// native edit button only there, so it never disappears without a replacement.
const MENU_MARK = "imageCopyRevealMenu";

/* ── strings ─────────────────────────────────────────────────────────── */

const REVEAL_LABEL = {
  en: Platform.isMacOS ? "Reveal in Finder" : Platform.isWin ? "Show in Explorer" : "Show in file manager",
  zh: Platform.isMacOS ? "在访达中显示" : "在文件管理器中显示",
};

const STRINGS = {
  en: {
    copy: "Copy image",
    reveal: REVEAL_LABEL.en,
    rename: "Rename after this note",
    compress: "Convert to WebP",
    edit: "Edit link",
    editImage: "Crop / Rotate / Flip",
    caption: "Edit caption",
    resize: "Resize",
    delete: "Delete image",
    more: "Image actions",

    copyCommand: "Copy image under cursor",
    revealCommand: `${REVEAL_LABEL.en}: image under cursor`,
    renameCommand: "Rename image under cursor after this note",
    editImageCommand: "Edit image under cursor (crop, rotate, flip)",
    captionCommand: "Add or edit caption for image under cursor",
    resizeCommand: "Resize image under cursor",
    deleteCommand: "Delete image under cursor",
    compressCommand: "Convert image under cursor to WebP",

    editorTitle: "Edit image",
    ratioFree: "Custom",
    ratioCircle: "Circle",
    rotateLeft: "Rotate left",
    rotateRight: "Rotate right",
    flipH: "Flip horizontal",
    flipV: "Flip vertical",
    reset: "Reset",
    cancel: "Cancel",
    save: "Save",
    saving: "Saving…",
    savedImage: "Image updated (original moved to trash)",
    savedImageNoTrash: "Image updated",
    editFailed: "Could not save edited image",
    captionTitle: "Image caption",
    captionPlaceholder: "Enter caption shown at bottom-left (leave empty to clear)",
    captionSaved: "Caption updated",
    captionCleared: "Caption cleared",

    copied: "Image copied",
    copyFailed: "Could not copy the image",
    notFound: "Could not find the image file",
    revealFailed: "Could not open the containing folder",
    notInVault: "This only works on images stored in the vault",
    noNote: "Could not tell which note this image belongs to",

    renameSame: "Already named after this note",
    renamed: (name) => `Renamed to ${name}`,
    renameFailed: "Could not rename the image",

    original: "Original",
    notLocated: "Could not find this image's link in the note",
    deletedLink: "Image removed",
    deletedFile: "Image removed, and its file deleted",
    keptInUse: (n) => `Image removed. The file is used in ${n} more place${n === 1 ? "" : "s"}, so it was kept`,
    keptCancelled: "Image removed, file kept",
    deleteFailed: "Image removed, but its file could not be deleted",

    unsupported: "Only PNG, JPEG and BMP can be converted",
    alreadyWebp: "Already a WebP, not compressing it again",
    working: "Converting…",
    undecodable: "Could not read this image. Its contents may not match its extension",
    alreadySmall: "WebP would not be smaller, left untouched",
    compressed: (pct, from, to) => `Compressed ${pct}% (${from} → ${to}). Original moved to the trash.`,
    compressedKept: (pct, path) => `Compressed ${pct}%. The original could not be moved to the trash and is kept at ${path}`,
    compressFailed: "Could not convert the image. Nothing was changed",
    rolledBackFailed: "Converting failed and could not be fully undone. The original is kept at",
    qualityName: "WebP quality",
    qualityDesc: "Higher keeps more detail and produces bigger files. 90 is a good starting point for screenshots.",
    toolbarHeading: "Image toolbar buttons",
    toolbarDesc: "Reorder or hide buttons shown in the top-right toolbar of images.",
    moveUp: "Move up",
    moveDown: "Move down",
    resetToolbar: "Reset default order",
  },
  zh: {
    copy: "复制图片",
    reveal: REVEAL_LABEL.zh,
    rename: "重命名为笔记名",
    compress: "转为 WebP",
    edit: "编辑链接",
    editImage: "裁剪 / 旋转 / 翻转",
    caption: "图片说明",
    resize: "调整大小",
    delete: "删除图片",
    more: "图片操作",

    copyCommand: "复制鼠标下的图片",
    revealCommand: `${REVEAL_LABEL.zh}：鼠标下的图片`,
    renameCommand: "把鼠标下的图片重命名为笔记名",
    editImageCommand: "编辑鼠标下的图片（裁剪、旋转、翻转）",
    captionCommand: "为鼠标下的图片添加或修改说明",
    resizeCommand: "调整鼠标下图片的大小",
    deleteCommand: "删除鼠标下的图片",
    compressCommand: "把鼠标下的图片转为 WebP",

    editorTitle: "编辑图片",
    ratioFree: "自定义",
    ratioCircle: "圆形",
    rotateLeft: "左转 90°",
    rotateRight: "右转 90°",
    flipH: "水平翻转",
    flipV: "垂直翻转",
    reset: "重置",
    cancel: "取消",
    save: "保存",
    saving: "正在保存…",
    savedImage: "已保存编辑后的图片（原图已移到废纸篓）",
    savedImageNoTrash: "已保存编辑后的图片",
    editFailed: "保存编辑后的图片失败",
    captionTitle: "图片说明",
    captionPlaceholder: "输入显示在图片左下角的说明文字（留空清除）",
    captionSaved: "已更新图片说明",
    captionCleared: "已清除图片说明",

    copied: "已复制图片",
    copyFailed: "复制图片失败",
    notFound: "没有找到图片文件",
    revealFailed: "无法打开所在文件夹",
    notInVault: "只能处理库内的图片",
    noNote: "无法确定图片所在的笔记",

    renameSame: "文件名已经和笔记一致",
    renamed: (name) => `已重命名为 ${name}`,
    renameFailed: "重命名失败",

    original: "原始",
    notLocated: "在笔记里找不到这张图片的链接",
    deletedLink: "已删除图片",
    deletedFile: "已删除图片和图片文件",
    keptInUse: (n) => `已删除图片；还有 ${n} 处在用这个文件，文件保留`,
    keptCancelled: "已删除图片，图片文件保留",
    deleteFailed: "已删除图片，但图片文件没能删掉",

    unsupported: "只支持 PNG、JPEG、BMP 转 WebP",
    alreadyWebp: "已经是 WebP，不重复有损压缩",
    working: "正在压缩…",
    undecodable: "读不出这张图片，文件内容可能和扩展名不符",
    alreadySmall: "转成 WebP 反而更大，未做改动",
    compressed: (pct, from, to) => `已压缩 ${pct}%（${from} → ${to}），原图已移到废纸篓`,
    compressedKept: (pct, path) => `已压缩 ${pct}%。原图没能移到废纸篓，保留在 ${path}`,
    compressFailed: "压缩失败，没有做任何改动",
    rolledBackFailed: "压缩失败，且没能完全恢复。原图保留在",
    qualityName: "WebP 质量",
    qualityDesc: "越高越清晰，文件也越大。截图建议 90。",
    toolbarHeading: "图片右上角按钮",
    toolbarDesc: "可调整图片右上角按钮的显示顺序，或隐藏不需要的按钮（保存后立即生效）。",
    moveUp: "上移",
    moveDown: "下移",
    resetToolbar: "恢复默认顺序",
  },
};

function t(key) {
  const lang = window.localStorage.getItem("language") || "en";
  const table = lang.startsWith("zh") ? STRINGS.zh : STRINGS.en;
  return table[key];
}

/* ── locating the file behind an embed ───────────────────────────────── */

/** Recover the on-disk path from the app:// URL of a rendered <img>. */
function pathFromSrc(src) {
  if (!src) return null;
  try {
    const url = new URL(src);
    if (url.protocol !== "app:") return null;
    const path = decodeURIComponent(url.pathname);
    return path.startsWith("/") ? path : "/" + path;
  } catch (error) {
    return null;
  }
}

function leafForEmbed(app, embedEl) {
  return app.workspace.getLeavesOfType("markdown").find((leaf) => leaf.view?.containerEl?.contains(embedEl)) ?? null;
}

/** Which note is this embed rendered in? The active file is only a fallback. */
function noteForEmbed(app, embedEl) {
  return leafForEmbed(app, embedEl)?.view.file ?? app.workspace.getActiveFile();
}

/** The vault file behind the embed, or null for remote images. */
function resolveFile(app, embedEl) {
  const linkpath = embedEl.getAttribute("src");
  const note = noteForEmbed(app, embedEl);
  if (linkpath && !/^https?:/i.test(linkpath)) {
    const dest = app.metadataCache.getFirstLinkpathDest(linkpath.split("#")[0], note?.path ?? "");
    if (dest) return dest;
  }

  const img = embedEl.querySelector("img");
  const abs = pathFromSrc(img?.getAttribute("src") || img?.src);
  const adapter = app.vault.adapter;
  if (abs && adapter instanceof FileSystemAdapter) {
    const base = adapter.getBasePath();
    if (abs.startsWith(base + "/")) {
      const file = app.vault.getFileByPath(abs.slice(base.length + 1));
      if (file) return file;
    }
  }
  return null;
}

/**
 * Absolute path, for the actions that hand a path to the operating system.
 * The vault is asked first: it already knows the file exists, which is why
 * nothing here needs to touch the filesystem to check.
 */
function resolvePath(app, embedEl) {
  const file = resolveFile(app, embedEl);
  const adapter = app.vault.adapter;
  if (file && adapter instanceof FileSystemAdapter) return adapter.getFullPath(file.path);

  // Not a vault file — an absolute link, or one pointing outside the vault.
  const img = embedEl.querySelector("img");
  return pathFromSrc(img?.getAttribute("src") || img?.src);
}

const joinPath = (dir, name) => (dir && dir !== "/" ? `${dir}/${name}` : name);

/* ── the link text behind an embed ───────────────────────────────────── */

// The same two patterns Obsidian uses for a whole embed, wikilink and Markdown.
const WIKI_EMBED = /^(!?\[\[)(.*?)(\|(.*))?(]])$/;
const MD_EMBED = /^(!?\[)(.*?)(]\(\s*)((<[^>]*?>|[^ "]+?)(\s+([^ ]+|"[^"]+"|'[^']+'|\([^']+\)))?)?(\s*\))$/;
// Every embed in a note, for finding the one a rendered image came from.
const ANY_EMBED = /!\[\[[^\]\n]+?\]\]|!\[[^\]\n]*\]\([^)\n]*\)/g;
// Every link of either kind, embedded or not, for counting references.
const ANY_LINK = /\[\[([^\]\n]+?)\]\]|\]\(\s*(<[^>\n]*>|[^)\s]+)[^)\n]*\)/g;

const SIZE = /^\s*[0-9]+\s*(?:x\s*[0-9]+\s*)?$/;

/** Put a width into, or with null take it out of, the alias part of a link. */
function withSize(alias, width) {
  const size = width == null ? "" : String(width);
  if (!alias || SIZE.test(alias)) return size;
  const tail = size ? `|${size}` : "";
  const bar = alias.lastIndexOf("|");
  if (bar !== -1 && SIZE.test(alias.slice(bar + 1))) return alias.slice(0, bar) + tail;
  return alias + tail;
}

/** Rewrite an embed's width the way Obsidian's own resize handle does. */
function setLinkWidth(text, width) {
  let m = text.match(WIKI_EMBED);
  if (m) {
    const alias = withSize(m[4] ?? "", width);
    return `![[${m[2]}${alias ? `|${alias}` : ""}]]`;
  }
  m = text.match(MD_EMBED);
  if (m) return m[1] + withSize(m[2], width) + m[3] + (m[4] ?? "") + m[8];
  return text;
}

/** The width an embed's text asks for, or null when it has none. */
function linkWidth(text) {
  const m = text.match(WIKI_EMBED);
  const alias = m ? m[4] ?? "" : text.match(MD_EMBED)?.[2] ?? "";
  const size = alias.slice(alias.lastIndexOf("|") + 1);
  return SIZE.test(size) ? parseInt(size, 10) : null;
}

/** Extract the caption part from an alias (stripping any trailing |width). */
function extractCaption(alias) {
  if (!alias) return "";
  const trimmed = alias.trim();
  if (!trimmed || SIZE.test(trimmed)) return "";
  const bar = trimmed.lastIndexOf("|");
  if (bar !== -1 && SIZE.test(trimmed.slice(bar + 1))) {
    return trimmed.slice(0, bar).trim();
  }
  return trimmed;
}

/** Replace the caption part of an alias while preserving any trailing |width. */
function withCaption(alias, caption) {
  const clean = (caption || "").replace(/[\r\n|]+/g, " ").trim();
  const trimmed = (alias || "").trim();
  let size = "";
  if (SIZE.test(trimmed)) {
    size = trimmed;
  } else {
    const bar = trimmed.lastIndexOf("|");
    if (bar !== -1 && SIZE.test(trimmed.slice(bar + 1))) {
      size = trimmed.slice(bar + 1).trim();
    }
  }
  if (clean && size) return `${clean}|${size}`;
  return clean || size;
}

/** The caption written in an embed's link, or "" when none. */
function linkCaption(text) {
  const m = text.match(WIKI_EMBED);
  const alias = m ? m[4] ?? "" : text.match(MD_EMBED)?.[2] ?? "";
  return extractCaption(alias);
}

/** Rewrite an embed's caption while keeping its target and width intact. */
function setLinkCaption(text, caption) {
  let m = text.match(WIKI_EMBED);
  if (m) {
    const alias = withCaption(m[4] ?? "", caption);
    return `![[${m[2]}${alias ? `|${alias}` : ""}]]`;
  }
  m = text.match(MD_EMBED);
  if (m) return m[1] + withCaption(m[2], caption) + m[3] + (m[4] ?? "") + m[8];
  return text;
}

/** Normalize a Markdown link URL / img src so fragments and URI escapes match consistently. */
function normalizeUrl(raw) {
  if (!raw) return null;
  let url = raw.trim();
  if (url.startsWith("<") && url.endsWith(">")) url = url.slice(1, -1).trim();
  try {
    url = decodeURI(url);
  } catch (error) {
    // Leave a malformed escape as it was written.
  }
  return url.split("#")[0];
}

/** The link target written in an embed or link, without subpath or size. */
function linkpathOf(text) {
  let m = text.match(WIKI_EMBED);
  if (m) return m[2].split("#")[0];
  m = text.match(MD_EMBED);
  if (!m || !m[5]) return null;
  return normalizeUrl(m[5]);
}

/** What a link points at: the vault file, or the URL itself for remote images. */
function targetOf(app, linkpath, sourcePath) {
  if (!linkpath) return null;
  if (/^[a-z][a-z0-9+.-]*:/i.test(linkpath)) return linkpath;
  return app.metadataCache.getFirstLinkpathDest(linkpath, sourcePath);
}

function editorViewFor(app, embedEl) {
  try {
    const view = require("@codemirror/view").EditorView.findFromDOM(embedEl);
    if (view) return view;
  } catch (error) {
    // Fall through to the editor that owns the leaf.
  }
  return leafForEmbed(app, embedEl)?.view.editor?.cm ?? null;
}

/**
 * Where in the note's text this rendered image comes from. Of the embeds that
 * point at the same file, the one nearest the widget's position wins; that is
 * the widget itself, unless it is drawn inside something larger like a callout.
 */
function locateLink(app, embedEl) {
  const view = editorViewFor(app, embedEl);
  if (!view || !embedEl.isConnected) return null;
  const note = noteForEmbed(app, embedEl);
  const sourcePath = note?.path ?? "";
  const file = resolveFile(app, embedEl);
  const rawSrc = embedEl.getAttribute("src") || embedEl.querySelector("img")?.getAttribute("src");
  const want = file ?? normalizeUrl(rawSrc);
  if (!want) return null;

  let pos = 0;
  try {
    pos = view.posAtDOM(embedEl);
  } catch (error) {
    // Unknown position: any embed of the same file will be judged by distance from the top.
  }

  const doc = view.state.doc.toString();
  let best = null;
  let bestDistance = Infinity;
  for (const m of doc.matchAll(ANY_EMBED)) {
    const from = m.index;
    const to = from + m[0].length;
    if (targetOf(app, linkpathOf(m[0]), sourcePath) !== want) continue;
    const distance = pos < from ? from - pos : pos > to ? pos - to : 0;
    if (distance < bestDistance) {
      best = { from, to, text: m[0] };
      bestDistance = distance;
    }
  }
  return best && { view, file, note, ...best };
}

/** The rendered embed for the link at [from, to], after the editor has redrawn it. */
function embedAt(view, from, to) {
  for (const el of view.contentDOM.querySelectorAll(".image-embed")) {
    try {
      const pos = view.posAtDOM(el);
      if (pos >= from && pos <= to) return el;
    } catch (error) {
      // Not part of this editor's document.
    }
  }
  return null;
}

/** How many links in a piece of note text point at `file`. */
function countLinksIn(app, text, file, sourcePath) {
  let count = 0;
  for (const m of text.matchAll(ANY_LINK)) {
    let linkpath = m[1] !== undefined ? m[1].split("|")[0] : m[2];
    if (m[2] !== undefined) {
      if (linkpath.startsWith("<") && linkpath.endsWith(">")) linkpath = linkpath.slice(1, -1).trim();
      try {
        linkpath = decodeURI(linkpath);
      } catch (error) {
        // Keep it as written.
      }
    }
    if (targetOf(app, linkpath.split("#")[0], sourcePath) === file) count += 1;
  }
  return count;
}

/**
 * How many places other than this one still use `file`. Whenever there is
 * doubt the answer leans towards "still used", because the cost of a wrong
 * guess is a deleted file rather than a stray one.
 */
async function otherReferences(app, file, note, noteText) {
  const notePath = note?.path ?? "";
  // This note is read from the editor, not the cache, which may not have
  // caught up with the last few keystrokes yet.
  let count = Math.max(countLinksIn(app, noteText, file, notePath) - 1, 0);

  const resolved = app.metadataCache.resolvedLinks;
  for (const source in resolved) {
    if (source !== notePath) count += resolved[source][file.path] ?? 0;
  }

  // Other notes open in an editor may hold edits the cache has not seen.
  for (const leaf of app.workspace.getLeavesOfType("markdown")) {
    const path = leaf.view?.file?.path;
    if (!path || path === notePath || resolved[path]?.[file.path]) continue;
    if ((leaf.view.editor?.getValue() ?? "").includes(file.name)) count += 1;
  }

  // Recent versions index canvases; for any the cache has not credited with
  // this file, look inside directly.
  for (const canvas of app.vault.getFiles()) {
    if (canvas.extension !== "canvas" || resolved[canvas.path]?.[file.path]) continue;
    if ((await app.vault.cachedRead(canvas)).includes(file.name)) count += 1;
  }
  return count;
}

/* ── actions ─────────────────────────────────────────────────────────── */

/**
 * Re-encode an image as PNG bytes, for formats nativeImage cannot read.
 *
 * Decoded from the file's own bytes rather than painted from the <img> on the
 * page: that one is served from an app://<hash>/ origin, which taints the
 * canvas and makes it refuse to export.
 */
async function renderToPng(app, embedEl) {
  const file = resolveFile(app, embedEl);
  const img = embedEl.querySelector("img");
  let source;
  if (file) source = await createImageBitmap(new Blob([await app.vault.readBinary(file)]));
  else if (img) source = img; // Outside the vault: may be refused, and is reported if so.
  else return null;

  const canvas = createEl("canvas");
  canvas.width = source.naturalWidth || source.width;
  canvas.height = source.naturalHeight || source.height;
  canvas.getContext("2d").drawImage(source, 0, 0);
  if (source !== img) source.close();
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
  // Loaded here rather than at the top: Node modules do not exist on mobile,
  // and only the desktop copy path needs a Buffer.
  const { Buffer } = require("buffer");
  return blob ? Buffer.from(await blob.arrayBuffer()) : null;
}

async function copyImage(app, embedEl) {
  const { clipboard, nativeImage } = require("electron");
  const path = resolvePath(app, embedEl);

  // The clipboard carries decoded pixels, never the file's own bytes, so a
  // compressed source still arrives at the far end as a full-size bitmap.
  let image = null;
  if (path) {
    const fromFile = nativeImage.createFromPath(path);
    if (!fromFile.isEmpty()) image = fromFile;
  }
  if (!image) {
    // nativeImage reads only PNG and JPEG, so WebP and friends go via canvas.
    try {
      const png = await renderToPng(app, embedEl);
      if (png) image = nativeImage.createFromBuffer(png);
    } catch (error) {
      console.error("Image Copy and Reveal: re-encoding for the clipboard failed", error);
    }
  }
  if (!image || image.isEmpty()) {
    new Notice(t("copyFailed"));
    return;
  }

  try {
    // Only the bitmap. A file reference would let a paste land as the small
    // file, but on macOS writing a custom pasteboard type clears the
    // pasteboard, so the two displace each other — and the bitmap is what
    // every target understands.
    clipboard.writeImage(image);
    new Notice(t("copied"));
  } catch (error) {
    console.error("Image Copy and Reveal: writing to the clipboard failed", error);
    new Notice(t("copyFailed"));
  }
}

function revealImage(app, embedEl) {
  const path = resolvePath(app, embedEl);
  if (!path) {
    new Notice(t("notFound"));
    return;
  }
  try {
    require("electron").shell.showItemInFolder(path);
  } catch (error) {
    console.error("Image Copy and Reveal: showItemInFolder failed", error);
    new Notice(t("revealFailed"));
  }
}

// Obsidian forbids these in file names; # ^ [ ] additionally break wikilinks.
const ILLEGAL_IN_FILENAME = /[*"\\/<>:|?#^[\]]/g;

async function renameAfterNote(app, embedEl) {
  const file = resolveFile(app, embedEl);
  if (!file) {
    new Notice(t("notInVault"));
    return;
  }
  const note = noteForEmbed(app, embedEl);
  if (!note) {
    new Notice(t("noNote"));
    return;
  }

  const base = note.basename.replace(ILLEGAL_IN_FILENAME, "").trim();
  const dir = file.parent?.path ?? "";

  // First image of a note takes the bare note name; the ones after it get
  // -1, -2, … and the counter skips over names that are already taken.
  let suffix = 0;
  let target = joinPath(dir, `${base}.${file.extension}`);
  while (target !== file.path && app.vault.getAbstractFileByPath(target)) {
    suffix += 1;
    target = joinPath(dir, `${base}-${suffix}.${file.extension}`);
  }
  if (target === file.path) {
    new Notice(t("renameSame"));
    return;
  }

  try {
    await app.fileManager.renameFile(file, target);
    new Notice(t("renamed")(target.split("/").pop()));
  } catch (error) {
    console.error("Image Copy and Reveal: rename failed", error);
    new Notice(t("renameFailed"));
  }
}

/**
 * Remove the embed from the note, then the file too when nothing else uses
 * it. The undoable step goes first; the file is touched last, and only
 * through Obsidian's own deletion, so the user's confirm-before-deleting and
 * trash settings decide what happens to it.
 */
async function deleteImage(app, embedEl) {
  const found = locateLink(app, embedEl);
  if (!found) {
    new Notice(t("notLocated"));
    return;
  }
  const { view, file, note, text } = found;

  let others = 0;
  if (file) {
    const noteText = leafForEmbed(app, embedEl)?.view.editor?.getValue() ?? view.state.doc.toString();
    others = await otherReferences(app, file, note, noteText);
  }

  // Counting may have waited on disk reads; the link must still be where it was.
  const again = locateLink(app, embedEl);
  if (!again || again.text !== text) {
    new Notice(t("notLocated"));
    return;
  }
  let { from, to } = again;
  const line = view.state.doc.lineAt(from);
  // An image on a line of its own takes its line break with it.
  if (line.text.trim() === text && line.number < view.state.doc.lines) {
    from = line.from;
    to = line.to + 1;
  }
  view.dispatch({ changes: { from, to, insert: "" }, userEvent: "delete.selection" });

  if (!file) {
    new Notice(t("deletedLink"));
    return;
  }
  if (others > 0) {
    new Notice(t("keptInUse")(others));
    return;
  }
  try {
    const deleted = await app.fileManager.promptForDeletion(file);
    new Notice(t(deleted ? "deletedFile" : "keptCancelled"));
  } catch (error) {
    console.error("Image Copy and Reveal: deleting the file failed", error);
    new Notice(t("deleteFailed"));
  }
}

/* ── WebP conversion (desktop) ───────────────────────────────────────── */

const WEBP_SOURCES = ["png", "jpg", "jpeg", "bmp"];

// Below this, a rewrite costs more than it saves.
const MIN_SAVING_BYTES = 1024;
const MIN_SAVING_RATIO = 0.01;

// How long the vault gets to confirm a rename, and the notes to follow it.
const CONFIRM_MS = 8000;

function formatSize(bytes) {
  if (bytes >= 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  return `${Math.round(bytes / 1024)} KB`;
}

/** Re-encode through the WebP encoder Chromium already ships with. Throws when the bytes will not decode. */
async function encodeWebp(source, quality) {
  const bitmap = await createImageBitmap(new Blob([source]));
  const canvas = createEl("canvas");
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  canvas.getContext("2d").drawImage(bitmap, 0, 0);
  bitmap.close();
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/webp", quality / 100));
  // Without a WebP encoder the browser quietly hands back a PNG instead.
  if (!blob || blob.type !== "image/webp") return null;
  return blob.arrayBuffer();
}

/** Wait until `check` holds, giving up at the deadline. */
async function until(check, ms = CONFIRM_MS) {
  const deadline = Date.now() + ms;
  for (;;) {
    if (await check()) return true;
    if (Date.now() >= deadline) return false;
    await new Promise((resolve) => setTimeout(resolve, 25));
  }
}

/** Remove a backup folder, and the folder holding backups once it is empty. */
async function discardBackup(adapter, backupDir) {
  await adapter.rmdir(backupDir, true);
  const root = backupDir.slice(0, backupDir.lastIndexOf("/"));
  const rest = await adapter.list(root);
  // Checked empty just above; rmdir without recursion fails on any folder (EISDIR).
  if (!rest.files.length && !rest.folders.length) await adapter.rmdir(root, true);
}

/** A note's text as it stands: the open editor's, when it is open. */
async function currentText(app, file) {
  const leaf = app.workspace.getLeavesOfType("markdown").find((l) => l.view?.file === file);
  return leaf?.view.editor?.getValue() ?? app.vault.read(file);
}

/** How strongly a note or canvas points at `file`: links for a note, presence for a canvas. */
async function pointing(app, path, file) {
  const source = app.vault.getFileByPath(path);
  if (!source) return 0;
  const text = await currentText(app, source);
  if (source.extension === "canvas") return text.includes(file.path) ? 1 : 0;
  return countLinksIn(app, text, file, path);
}

/**
 * Convert in place and move the original to the system trash.
 *
 * Nothing new appears in the vault on the way: the image is overwritten and
 * renamed rather than recreated, and the original waits in the plugin's own
 * folder, which the vault does not index. Another plugin that renames new
 * attachments as they arrive therefore never sees anything to act on. The
 * original is only let go once the vault confirms the new name and every
 * note that pointed at the image points at it again; any failure before that
 * puts the old name and bytes back.
 */
async function compressImage(plugin, embedEl) {
  const { app } = plugin;
  const file = resolveFile(app, embedEl);
  if (!file) {
    new Notice(t("notInVault"));
    return;
  }
  const extension = file.extension.toLowerCase();
  if (extension === "webp") {
    // Re-encoding an already lossy file only throws away more detail.
    new Notice(t("alreadyWebp"));
    return;
  }
  if (!WEBP_SOURCES.includes(extension)) {
    new Notice(t("unsupported"));
    return;
  }
  if (plugin.converting.has(file)) return;
  plugin.converting.add(file);
  const notice = new Notice(t("working"), 0);
  try {
    await convertFile(plugin, file);
  } finally {
    notice.hide();
    plugin.converting.delete(file);
  }
}

async function convertFile(plugin, file) {
  const { app } = plugin;
  const adapter = app.vault.adapter;
  const source = await app.vault.readBinary(file);

  let webp;
  try {
    webp = await encodeWebp(source, plugin.settings.quality);
  } catch (error) {
    console.error("Image Copy and Reveal: decoding failed", error);
    new Notice(t("undecodable"));
    return;
  }
  if (!webp) {
    new Notice(t("compressFailed"));
    return;
  }
  const saved = source.byteLength - webp.byteLength;
  if (saved < MIN_SAVING_BYTES || saved / source.byteLength < MIN_SAVING_RATIO) {
    new Notice(t("alreadySmall"));
    return;
  }

  const dir = file.parent?.path ?? "";
  let target = joinPath(dir, `${file.basename}.webp`);
  for (let suffix = 1; app.vault.getAbstractFileByPath(target); suffix += 1) {
    target = joinPath(dir, `${file.basename}-${suffix}.webp`);
  }

  // Unsaved edits are written out first, so the link update below works on
  // what is on screen instead of racing an editor buffer.
  for (const leaf of app.workspace.getLeavesOfType("markdown")) await leaf.view.save?.();

  // What has to point at the image afterwards, measured before anything moves.
  const expected = new Map();
  const resolved = app.metadataCache.resolvedLinks;
  for (const path in resolved) {
    if (resolved[path][file.path]) expected.set(path, await pointing(app, path, file));
  }

  const originalPath = file.path;
  const backupDir = `${plugin.manifest.dir}/originals/${Date.now()}`;
  const backupPath = `${backupDir}/${file.name}`;
  try {
    await adapter.mkdir(backupDir);
    await adapter.writeBinary(backupPath, source);
    if ((await adapter.stat(backupPath))?.size !== source.byteLength) throw new Error("backup incomplete");
  } catch (error) {
    console.error("Image Copy and Reveal: could not back up the original", error);
    await discardBackup(adapter, backupDir).catch(() => {});
    new Notice(t("compressFailed"));
    return;
  }

  let modified = false;
  try {
    await app.vault.modifyBinary(file, webp);
    modified = true;
    await app.fileManager.renameFile(file, target);
    // renameFile returns before the vault index has caught up; ask the index.
    if (!(await until(() => app.vault.getAbstractFileByPath(target) === file))) throw new Error("rename not confirmed");
    for (const [path, count] of expected) {
      if (!(await until(async () => (await pointing(app, path, file)) >= count))) {
        throw new Error(`links in ${path} did not follow the rename`);
      }
    }
  } catch (error) {
    console.error("Image Copy and Reveal: conversion failed, undoing", error);
    try {
      // In reverse: the name first, so the links follow it back, then the bytes.
      if (file.path !== originalPath) {
        await app.fileManager.renameFile(file, originalPath);
        if (!(await until(() => app.vault.getAbstractFileByPath(originalPath) === file))) throw new Error("rename back not confirmed");
      }
      if (modified) await app.vault.modifyBinary(file, source);
      await discardBackup(adapter, backupDir);
      new Notice(t("compressFailed"));
    } catch (undoError) {
      console.error("Image Copy and Reveal: undoing failed; the original is kept", undoError);
      new Notice(`${t("rolledBackFailed")} ${backupPath}`, 0);
    }
    return;
  }

  const percent = Math.round((saved / source.byteLength) * 100);
  // The original goes to the system trash under its own name.
  const trashed = await adapter.trashSystem(backupPath).catch(() => false);
  if (!trashed) {
    new Notice(t("compressedKept")(percent, backupPath), 0);
    return;
  }
  await discardBackup(adapter, backupDir).catch(() => {});
  new Notice(t("compressed")(percent, formatSize(source.byteLength), formatSize(webp.byteLength)));
}

/* ── resize panel (mobile, where Obsidian draws no resize handle) ─────── */

const MIN_WIDTH = 20; // Obsidian's own handle stops here too.
const PRESETS = [25, 50, 75, 100];

class ResizePanel {
  constructor(found, initialEmbedEl, onClose) {
    this.view = found.view;
    this.from = found.from;
    this.text = found.text;
    this.onClose = onClose;
    this.embedEl = initialEmbedEl || embedAt(this.view, found.from, found.to);
    this.embedSrc =
      initialEmbedEl?.getAttribute("src") ||
      initialEmbedEl?.querySelector("img")?.getAttribute("src") ||
      "";
    this.lastAnchorRect = null;
    // Match the column/callout width when inside a visual block, else the editor's text column.
    const box = this.embedEl?.closest(".tt-column-card, .tt-callout-body-wrap");
    const ceiling = box ? Math.max(MIN_WIDTH, box.clientWidth - 24) : this.view.contentDOM.offsetWidth;
    this.max = Math.max(MIN_WIDTH, ceiling);

    const el = (this.el = document.body.createDiv("image-copy-reveal-resize"));
    const row = el.createDiv("image-copy-reveal-resize-row");
    this.slider = row.createEl("input", { type: "range" });
    this.slider.min = String(MIN_WIDTH);
    this.slider.max = String(this.max);
    this.valueEl = row.createSpan("image-copy-reveal-resize-value");

    const presets = el.createDiv("image-copy-reveal-resize-presets");
    for (const pct of PRESETS) {
      presets.createEl("button", { text: `${pct}%` }).addEventListener("click", () =>
        this.apply(Math.max(MIN_WIDTH, Math.round((this.max * pct) / 100)))
      );
    }
    presets.createEl("button", { text: t("original") }).addEventListener("click", () => this.apply(null));

    // Dragging only repaints; the note changes once, on release.
    this.slider.addEventListener("input", () => this.preview(Number(this.slider.value)));
    this.slider.addEventListener("change", () => this.apply(Number(this.slider.value)));

    this.showValue(linkWidth(this.text));
    this.place();

    this.onPointerDown = (event) => {
      if (!el.contains(event.target)) this.close();
    };
    this.onKeyDown = (event) => {
      if (event.key === "Escape") this.close();
    };
    this.onScroll = () => this.place();
    // Next tick, so the tap that opened the panel does not also close it.
    window.setTimeout(() => {
      if (!this.el) return;
      document.addEventListener("pointerdown", this.onPointerDown, true);
      document.addEventListener("keydown", this.onKeyDown, true);
      this.view.scrollDOM.addEventListener("scroll", this.onScroll, { passive: true });
    }, 0);
  }

  img() {
    if (!this.embedEl?.isConnected) {
      let next = embedAt(this.view, this.from, this.from + this.text.length);
      if (!next && this.embedSrc) {
        for (const el of this.view.contentDOM.querySelectorAll(".image-embed")) {
          const s = el.getAttribute("src") || el.querySelector("img")?.getAttribute("src") || "";
          if (s && s === this.embedSrc) {
            next = el;
            break;
          }
        }
      }
      if (next) this.embedEl = next;
    }
    return this.embedEl?.isConnected ? this.embedEl.querySelector("img") : null;
  }

  showValue(width) {
    const shown = width ?? this.img()?.clientWidth ?? this.max;
    this.slider.value = String(Math.min(Math.max(shown, MIN_WIDTH), this.max));
    this.valueEl.setText(width == null ? t("original") : `${width}px`);
  }

  preview(width) {
    const img = this.img();
    if (img) img.width = width;
    this.valueEl.setText(`${width}px`);
  }

  apply(width) {
    const doc = this.view.state.doc;
    const to = this.from + this.text.length;
    // The note may have been edited elsewhere since the panel opened.
    if (to > doc.length || doc.sliceString(this.from, to) !== this.text) {
      new Notice(t("notLocated"));
      this.close();
      return;
    }
    const next = setLinkWidth(this.text, width);
    if (next !== this.text) {
      this.view.dispatch({ changes: { from: this.from, to, insert: next }, scrollIntoView: false });
      this.text = next;
    }
    const img = this.img();
    if (img) {
      if (width == null) img.removeAttribute("width");
      else img.width = width;
    }
    this.showValue(width);
    // Do not jump the panel if the block is mid-redraw; keep it anchored stably.
    window.setTimeout(() => {
      if (this.el) this.place();
    }, 60);
  }

  /** Below the image, kept on screen; above it when there is no room below. */
  place() {
    const target = this.img() ?? (this.embedEl?.isConnected ? this.embedEl : null);
    let anchor = target ? target.getBoundingClientRect() : null;
    if (anchor && anchor.width > 0 && anchor.height > 0) {
      this.lastAnchorRect = anchor;
    } else if (this.lastAnchorRect) {
      anchor = this.lastAnchorRect;
    } else {
      return;
    }
    const { offsetWidth: w, offsetHeight: h } = this.el;
    const margin = 8;
    let top = anchor.bottom + margin;
    if (top + h > window.innerHeight - margin) top = anchor.top - h - margin;
    top = Math.min(Math.max(top, margin), window.innerHeight - h - margin);
    const left = Math.min(Math.max(anchor.left, margin), window.innerWidth - w - margin);
    this.el.setCssStyles({ top: `${top}px`, left: `${Math.max(left, margin)}px` });
  }

  close() {
    if (!this.el) return;
    document.removeEventListener("pointerdown", this.onPointerDown, true);
    document.removeEventListener("keydown", this.onKeyDown, true);
    this.view.scrollDOM.removeEventListener("scroll", this.onScroll);
    this.el.remove();
    this.el = null;
    this.onClose(this);
  }
}

/** Obsidian's own edit button in this toolbar, when there is one. */
const nativeEditButton = (embedEl) => embedEl.querySelector(".embed-actions .edit-block-button");

/* ── caption modal & bottom-left overlay ─────────────────────────────── */

class CaptionModal extends Modal {
  constructor(app, currentCaption, onSubmit) {
    super(app);
    this.currentCaption = currentCaption;
    this.onSubmit = onSubmit;
  }

  onOpen() {
    const { contentEl } = this;
    contentEl.empty();
    this.modalEl.addClass("icr-caption-modal");
    contentEl.createEl("h3", { text: t("captionTitle"), cls: "icr-modal-title" });

    const input = contentEl.createEl("input", {
      type: "text",
      cls: "icr-caption-input",
      attr: { placeholder: t("captionPlaceholder") },
    });
    input.value = this.currentCaption || "";

    const submit = () => {
      const value = input.value.trim();
      this.close();
      this.onSubmit(value);
    };

    input.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        submit();
      }
    });

    const footer = contentEl.createDiv({ cls: "icr-modal-footer" });
    const cancelBtn = footer.createEl("button", { text: t("cancel"), attr: { type: "button" } });
    cancelBtn.addEventListener("click", () => this.close());
    const saveBtn = footer.createEl("button", { text: t("save"), cls: "mod-cta", attr: { type: "button" } });
    saveBtn.addEventListener("click", submit);

    window.setTimeout(() => {
      input.focus();
      input.select();
    }, 20);
  }

  onClose() {
    this.contentEl.empty();
  }
}

/* ── image editor modal (crop / rotate / flip) ───────────────────────── */

const CROP_RATIOS = [
  { id: "free", labelKey: "ratioFree", value: null, circle: false },
  { id: "1:1", label: "1:1", value: 1, circle: false },
  { id: "circle", labelKey: "ratioCircle", value: 1, circle: true },
  { id: "3:4", label: "3:4", value: 3 / 4, circle: false },
  { id: "9:16", label: "9:16", value: 9 / 16, circle: false },
  { id: "16:9", label: "16:9", value: 16 / 9, circle: false },
];

function mimeForExtension(ext) {
  const lower = (ext || "").toLowerCase();
  if (lower === "jpg" || lower === "jpeg") return "image/jpeg";
  if (lower === "webp") return "image/webp";
  return "image/png";
}

class ImageEditorModal extends Modal {
  constructor(plugin, file, embedEl) {
    super(plugin.app);
    this.plugin = plugin;
    this.file = file;
    this.embedEl = embedEl;
    this.bitmap = null;
    this.origBytes = null;
    this.rotation = 0;
    this.flipH = false;
    this.flipV = false;
    this.ratioId = "free";
    this.crop = { x: 0, y: 0, w: 1, h: 1 };
    this.drag = null;
    this.stageRect = { x: 0, y: 0, w: 1, h: 1 };
    this.saving = false;
  }

  async onOpen() {
    const { contentEl } = this;
    contentEl.empty();
    this.modalEl.addClass("icr-editor-modal");

    contentEl.createEl("h3", { text: t("editorTitle"), cls: "icr-modal-title" });

    try {
      this.origBytes = await this.app.vault.readBinary(this.file);
      this.bitmap = await createImageBitmap(new Blob([this.origBytes]));
    } catch (error) {
      console.error("Image Copy and Reveal: failed to decode image for editor", error);
      new Notice(t("undecodable"));
      this.close();
      return;
    }

    const stageWrap = contentEl.createDiv({ cls: "icr-editor-stage" });
    this.canvas = stageWrap.createEl("canvas", { cls: "icr-editor-canvas" });

    // Aspect ratio bar
    const ratioBar = contentEl.createDiv({ cls: "icr-editor-bar" });
    this.ratioButtons = new Map();
    for (const r of CROP_RATIOS) {
      const btn = ratioBar.createEl("button", {
        text: r.labelKey ? t(r.labelKey) : r.label,
        cls: `icr-editor-chip${r.id === this.ratioId ? " is-active" : ""}`,
        attr: { type: "button" },
      });
      btn.addEventListener("click", () => this.setRatio(r.id));
      this.ratioButtons.set(r.id, btn);
    }

    // Transform bar (rotate & flip & reset)
    const txBar = contentEl.createDiv({ cls: "icr-editor-bar" });
    const addTx = (icon, label, handler) => {
      const btn = txBar.createEl("button", {
        cls: "icr-editor-tool-btn",
        attr: { type: "button", "aria-label": label },
      });
      const ico = btn.createSpan({ cls: "icr-editor-tool-ico" });
      setIcon(ico, icon);
      btn.createSpan({ text: label });
      btn.addEventListener("click", handler);
    };
    addTx("rotate-ccw", t("rotateLeft"), () => {
      this.rotation = (this.rotation + 270) % 360;
      this.resetCropForRatio();
      this.draw();
    });
    addTx("rotate-cw", t("rotateRight"), () => {
      this.rotation = (this.rotation + 90) % 360;
      this.resetCropForRatio();
      this.draw();
    });
    addTx("flip-horizontal-2", t("flipH"), () => {
      this.flipH = !this.flipH;
      this.draw();
    });
    addTx("flip-vertical-2", t("flipV"), () => {
      this.flipV = !this.flipV;
      this.draw();
    });
    addTx("undo-2", t("reset"), () => {
      this.rotation = 0;
      this.flipH = false;
      this.flipV = false;
      this.setRatio("free");
      this.crop = { x: 0, y: 0, w: 1, h: 1 };
      this.draw();
    });

    // Footer: pixel dimensions + cancel/save
    const footer = contentEl.createDiv({ cls: "icr-modal-footer icr-editor-footer" });
    this.dimLabel = footer.createSpan({ cls: "icr-editor-dims" });
    const actions = footer.createDiv({ cls: "icr-editor-footer-actions" });
    const cancelBtn = actions.createEl("button", { text: t("cancel"), attr: { type: "button" } });
    cancelBtn.addEventListener("click", () => this.close());
    this.saveBtn = actions.createEl("button", { text: t("save"), cls: "mod-cta", attr: { type: "button" } });
    this.saveBtn.addEventListener("click", () => void this.saveEdited());

    this.bindPointerEvents();
    window.setTimeout(() => this.draw(), 20);
  }

  transformedSize() {
    const bw = this.bitmap.width;
    const bh = this.bitmap.height;
    return this.rotation % 180 === 0 ? { tw: bw, th: bh } : { tw: bh, th: bw };
  }

  ratioValue() {
    const found = CROP_RATIOS.find((r) => r.id === this.ratioId);
    return found ? found.value : null;
  }

  setRatio(id) {
    this.ratioId = id;
    for (const [key, btn] of this.ratioButtons.entries()) {
      btn.toggleClass("is-active", key === id);
    }
    this.resetCropForRatio();
    this.draw();
  }

  resetCropForRatio() {
    const targetRatio = this.ratioValue();
    if (!targetRatio) {
      this.crop = { x: 0, y: 0, w: 1, h: 1 };
      return;
    }
    const { tw, th } = this.transformedSize();
    const imgRatio = tw / th;
    let w = 1;
    let h = 1;
    if (imgRatio > targetRatio) {
      w = targetRatio / imgRatio;
    } else {
      h = imgRatio / targetRatio;
    }
    this.crop = { x: (1 - w) / 2, y: (1 - h) / 2, w, h };
  }

  bindPointerEvents() {
    const canvas = this.canvas;
    const toNorm = (clientX, clientY) => {
      const rect = canvas.getBoundingClientRect();
      const px = clientX - rect.left;
      const py = clientY - rect.top;
      const s = this.stageRect;
      return {
        px,
        py,
        nx: (px - s.x) / s.w,
        ny: (py - s.y) / s.h,
      };
    };

    const hitTest = (px, py) => {
      const s = this.stageRect;
      const cx1 = s.x + this.crop.x * s.w;
      const cy1 = s.y + this.crop.y * s.h;
      const cx2 = cx1 + this.crop.w * s.w;
      const cy2 = cy1 + this.crop.h * s.h;
      const hit = 18;
      if (Math.hypot(px - cx1, py - cy1) <= hit) return "nw";
      if (Math.hypot(px - cx2, py - cy1) <= hit) return "ne";
      if (Math.hypot(px - cx1, py - cy2) <= hit) return "sw";
      if (Math.hypot(px - cx2, py - cy2) <= hit) return "se";
      if (px >= cx1 && px <= cx2 && py >= cy1 && py <= cy2) return "move";
      return null;
    };

    canvas.addEventListener("pointerdown", (evt) => {
      const pt = toNorm(evt.clientX, evt.clientY);
      const mode = hitTest(pt.px, pt.py);
      if (!mode) return;
      evt.preventDefault();
      canvas.setPointerCapture(evt.pointerId);
      this.drag = {
        mode,
        startNx: pt.nx,
        startNy: pt.ny,
        startCrop: { ...this.crop },
      };
    });

    canvas.addEventListener("pointermove", (evt) => {
      if (!this.drag) return;
      evt.preventDefault();
      const pt = toNorm(evt.clientX, evt.clientY);
      const dx = pt.nx - this.drag.startNx;
      const dy = pt.ny - this.drag.startNy;
      const sc = this.drag.startCrop;
      const minSize = 0.06;
      const targetRatio = this.ratioValue();
      const { tw, th } = this.transformedSize();
      const imgRatio = tw / th;

      if (this.drag.mode === "move") {
        const nx = Math.max(0, Math.min(1 - sc.w, sc.x + dx));
        const ny = Math.max(0, Math.min(1 - sc.h, sc.y + dy));
        this.crop = { x: nx, y: ny, w: sc.w, h: sc.h };
        this.draw();
        return;
      }

      let x1 = sc.x;
      let y1 = sc.y;
      let x2 = sc.x + sc.w;
      let y2 = sc.y + sc.h;

      if (this.drag.mode.includes("w")) x1 = Math.max(0, Math.min(x2 - minSize, sc.x + dx));
      if (this.drag.mode.includes("e")) x2 = Math.min(1, Math.max(x1 + minSize, sc.x + sc.w + dx));
      if (this.drag.mode.includes("n")) y1 = Math.max(0, Math.min(y2 - minSize, sc.y + dy));
      if (this.drag.mode.includes("s")) y2 = Math.min(1, Math.max(y1 + minSize, sc.y + sc.h + dy));

      if (targetRatio) {
        // Maintain exact pixel aspect ratio: (w * tw) / (h * th) = targetRatio => w / h = targetRatio / imgRatio
        const normRatio = targetRatio / imgRatio;
        let w = x2 - x1;
        let h = w / normRatio;
        const maxH = this.drag.mode.includes("n") ? y2 : 1 - y1;
        if (h > maxH) {
          h = maxH;
          w = h * normRatio;
        }
        if (this.drag.mode.includes("w")) x1 = x2 - w;
        else x2 = x1 + w;
        if (this.drag.mode.includes("n")) y1 = y2 - h;
        else y2 = y1 + h;
      }

      this.crop = { x: x1, y: y1, w: Math.max(minSize, x2 - x1), h: Math.max(minSize, y2 - y1) };
      this.draw();
    });

    const endDrag = () => {
      this.drag = null;
    };
    canvas.addEventListener("pointerup", endDrag);
    canvas.addEventListener("pointercancel", endDrag);
  }

  draw() {
    if (!this.bitmap || !this.canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const cssW = Math.max(260, Math.min(560, this.canvas.parentElement?.clientWidth || 520));
    const cssH = 360;
    this.canvas.width = Math.round(cssW * dpr);
    this.canvas.height = Math.round(cssH * dpr);
    this.canvas.setCssStyles({ width: `${cssW}px`, height: `${cssH}px` });

    const ctx = this.canvas.getContext("2d");
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, cssW, cssH);

    const { tw, th } = this.transformedSize();
    const pad = 16;
    const scale = Math.min((cssW - pad * 2) / tw, (cssH - pad * 2) / th);
    const drawW = tw * scale;
    const drawH = th * scale;
    const offsetX = (cssW - drawW) / 2;
    const offsetY = (cssH - drawH) / 2;
    this.stageRect = { x: offsetX, y: offsetY, w: drawW, h: drawH };

    // Draw transformed image
    ctx.save();
    ctx.translate(offsetX + drawW / 2, offsetY + drawH / 2);
    ctx.rotate((this.rotation * Math.PI) / 180);
    ctx.scale(this.flipH ? -1 : 1, this.flipV ? -1 : 1);
    const bw = this.bitmap.width * scale;
    const bh = this.bitmap.height * scale;
    ctx.drawImage(this.bitmap, -bw / 2, -bh / 2, bw, bh);
    ctx.restore();

    // Crop overlay mask (circle or rectangle)
    const cx = offsetX + this.crop.x * drawW;
    const cy = offsetY + this.crop.y * drawH;
    const cw = this.crop.w * drawW;
    const ch = this.crop.h * drawH;
    const isCircle = this.ratioId === "circle";

    ctx.fillStyle = "rgba(0, 0, 0, 0.48)";
    ctx.beginPath();
    ctx.rect(offsetX, offsetY, drawW, drawH);
    if (isCircle) {
      ctx.arc(cx + cw / 2, cy + ch / 2, Math.min(cw, ch) / 2, 0, Math.PI * 2);
    } else {
      ctx.rect(cx, cy, cw, ch);
    }
    ctx.fill("evenodd");

    if (isCircle) {
      // Crisp circle outline + subtle dashed bounding frame
      ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.strokeRect(cx, cy, cw, ch);
      ctx.setLineDash([]);

      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx + cw / 2, cy + ch / 2, Math.min(cw, ch) / 2, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      // Rule of thirds lines
      ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx + cw / 3, cy);
      ctx.lineTo(cx + cw / 3, cy + ch);
      ctx.moveTo(cx + (2 * cw) / 3, cy);
      ctx.lineTo(cx + (2 * cw) / 3, cy + ch);
      ctx.moveTo(cx, cy + ch / 3);
      ctx.lineTo(cx + cw, cy + ch / 3);
      ctx.moveTo(cx, cy + (2 * ch) / 3);
      ctx.lineTo(cx + cw, cy + (2 * ch) / 3);
      ctx.stroke();

      // Crisp crop border
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      ctx.strokeRect(cx, cy, cw, ch);
    }

    // 4 corner handles
    const corners = [
      [cx, cy],
      [cx + cw, cy],
      [cx, cy + ch],
      [cx + cw, cy + ch],
    ];
    ctx.fillStyle = "#ffffff";
    for (const [hx, hy] of corners) {
      ctx.beginPath();
      ctx.arc(hx, hy, 6, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();

    const outW = Math.max(1, Math.round(this.crop.w * tw));
    const outH = Math.max(1, Math.round(this.crop.h * th));
    if (this.dimLabel) {
      this.dimLabel.setText(`${outW} × ${outH} px`);
    }
  }

  async saveEdited() {
    if (this.saving || !this.bitmap) return;
    this.saving = true;
    if (this.saveBtn) this.saveBtn.disabled = true;

    try {
      const { tw, th } = this.transformedSize();
      const fullCanvas = createEl("canvas");
      fullCanvas.width = tw;
      fullCanvas.height = th;
      const fctx = fullCanvas.getContext("2d");
      fctx.translate(tw / 2, th / 2);
      fctx.rotate((this.rotation * Math.PI) / 180);
      fctx.scale(this.flipH ? -1 : 1, this.flipV ? -1 : 1);
      fctx.drawImage(this.bitmap, -this.bitmap.width / 2, -this.bitmap.height / 2);

      const sx = Math.max(0, Math.round(this.crop.x * tw));
      const sy = Math.max(0, Math.round(this.crop.y * th));
      const sw = Math.max(1, Math.min(tw - sx, Math.round(this.crop.w * tw)));
      const sh = Math.max(1, Math.min(th - sy, Math.round(this.crop.h * th)));

      // Measure current displayed height in the note so we can preserve it after cropping
      const prevImgEl = this.embedEl?.querySelector("img");
      const prevRenderedHeight = prevImgEl ? prevImgEl.getBoundingClientRect().height : 0;
      const inGallery = !!this.embedEl?.classList.contains("isg-item");

      const outCanvas = createEl("canvas");
      outCanvas.width = sw;
      outCanvas.height = sh;
      const outCtx = outCanvas.getContext("2d");
      const mime = mimeForExtension(this.file.extension);

      if (this.ratioId === "circle") {
        // JPEG does not support alpha; fill white outside the circle to avoid black corners
        if (mime === "image/jpeg") {
          outCtx.fillStyle = "#ffffff";
          outCtx.fillRect(0, 0, sw, sh);
        }
        outCtx.beginPath();
        outCtx.arc(sw / 2, sh / 2, Math.min(sw, sh) / 2, 0, Math.PI * 2);
        outCtx.closePath();
        outCtx.clip();
      }
      outCtx.drawImage(fullCanvas, sx, sy, sw, sh, 0, 0, sw, sh);

      const q = mime === "image/webp" ? this.plugin.settings.quality / 100 : 0.92;
      const blob = await new Promise((resolve) => outCanvas.toBlob(resolve, mime, q));
      if (!blob) throw new Error("toBlob returned null");
      const outBuf = await blob.arrayBuffer();

      // Backup original outside vault namespace before in-place overwrite
      const adapter = this.app.vault.adapter;
      const backupDir = `${this.plugin.manifest.dir}/originals`;
      const backupPath = `${backupDir}/${Date.now()}-${this.file.name}`;
      let backedUp = false;
      try {
        if (!(await adapter.exists(backupDir))) await adapter.mkdir(backupDir);
        await adapter.writeBinary(backupPath, this.origBytes);
        backedUp = true;
      } catch (backupErr) {
        console.warn("Image Copy and Reveal: backup skipped", backupErr);
      }

      // In-place overwrite: zero create events, zero link breakage
      await this.app.vault.modifyBinary(this.file, outBuf);

      let trashed = false;
      if (backedUp && typeof adapter.trashSystem === "function") {
        try {
          trashed = await adapter.trashSystem(backupPath);
        } catch {
          trashed = false;
        }
      }

      // Preserve the previous rendered height in the note by adjusting Markdown width
      if (!inGallery && prevRenderedHeight >= 24 && this.embedEl?.isConnected) {
        const found = locateLink(this.app, this.embedEl);
        if (found) {
          const nextWidth = Math.max(40, Math.round(prevRenderedHeight * (sw / sh)));
          const nextLink = setLinkWidth(found.text, nextWidth);
          if (nextLink !== found.text) {
            found.view.dispatch({
              changes: { from: found.from, to: found.to, insert: nextLink },
              userEvent: "input",
            });
          }
        }
      }

      // Refresh rendered <img> in place so the user sees the edited image immediately
      const freshUrl = this.app.vault.getResourcePath(this.file);
      const bustUrl = `${freshUrl}${freshUrl.includes("?") ? "&" : "?"}icr=${Date.now()}`;
      const img = this.embedEl?.querySelector("img");
      if (img) img.setAttribute("src", bustUrl);

      new Notice(t(trashed ? "savedImage" : "savedImageNoTrash"));
      this.close();
    } catch (error) {
      console.error("Image Copy and Reveal: saving edited image failed", error);
      new Notice(t("editFailed"));
      this.saving = false;
      if (this.saveBtn) this.saveBtn.disabled = false;
    }
  }

  onClose() {
    if (this.bitmap) {
      this.bitmap.close();
      this.bitmap = null;
    }
    this.contentEl.empty();
  }
}

/* ── plugin ──────────────────────────────────────────────────────────── */

// One table drives the desktop buttons, the mobile menu and the commands.
//   button: shown in the desktop toolbar, left to right after Obsidian's own two
//   menu:   listed in the mobile "more" menu, top to bottom
//   electron: needs the desktop app, so it is neither shown nor registered on mobile
const ACTIONS = [
  { id: "edit-image-link", icon: "code-2", label: "edit", menu: true,
    available: (el) => !!nativeEditButton(el),
    run: (plugin, el) => nativeEditButton(el)?.click() },
  { id: "edit-image-pixels", icon: "crop", label: "editImage", command: "editImageCommand",
    button: true, menu: true,
    run: (plugin, el) => plugin.openImageEditor(el) },
  { id: "caption-image-under-cursor", icon: "pen-line", label: "caption", command: "captionCommand",
    button: true, menu: true,
    run: (plugin, el) => plugin.openCaptionModal(el) },
  { id: "resize-image-under-cursor", icon: "scaling", label: "resize", command: "resizeCommand",
    button: true, menu: true,
    run: (plugin, el) => plugin.openResizePanel(el) },
  { id: "rename-image-under-cursor", icon: "text-cursor-input", label: "rename", command: "renameCommand",
    button: true, menu: true,
    run: (plugin, el) => renameAfterNote(plugin.app, el) },
  { id: "compress-image-under-cursor", icon: "file-archive", label: "compress", command: "compressCommand",
    button: true, electron: true,
    run: (plugin, el) => compressImage(plugin, el) },
  { id: "reveal-image-under-cursor", icon: "folder-open", label: "reveal", command: "revealCommand",
    button: true, electron: true,
    run: (plugin, el) => revealImage(plugin.app, el) },
  { id: "copy-image-under-cursor", icon: "copy", label: "copy", command: "copyCommand",
    button: true, electron: true,
    run: (plugin, el) => copyImage(plugin.app, el) },
  { id: "delete-image-under-cursor", icon: "trash-2", label: "delete", command: "deleteCommand",
    button: true, menu: true, warning: true,
    run: (plugin, el) => deleteImage(plugin.app, el) },
];

const DEFAULT_TOOLBAR_ORDER = ACTIONS.filter((a) => a.button).map((a) => a.id);

const DEFAULT_SETTINGS = {
  quality: 90,
  toolbarOrder: DEFAULT_TOOLBAR_ORDER.slice(),
  hiddenButtons: [],
};

function getOrderedToolbarActions(settings) {
  const byId = new Map(ACTIONS.filter((a) => a.button).map((a) => [a.id, a]));
  const hidden = new Set(Array.isArray(settings.hiddenButtons) ? settings.hiddenButtons : []);
  const savedOrder = Array.isArray(settings.toolbarOrder) ? settings.toolbarOrder : [];
  const ordered = [];
  const seen = new Set();

  for (const id of savedOrder) {
    const act = byId.get(id);
    if (act && !seen.has(id)) {
      ordered.push(act);
      seen.add(id);
    }
  }
  for (const act of ACTIONS) {
    if (act.button && !seen.has(act.id)) {
      ordered.push(act);
      seen.add(act.id);
    }
  }
  return { ordered, hidden };
}

class ImageCopyRevealSettingTab extends PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display() {
    this.containerEl.empty();

    if (Platform.isDesktopApp) {
      new Setting(this.containerEl)
        .setName(t("qualityName"))
        .setDesc(t("qualityDesc"))
        .addSlider((slider) =>
          slider
            .setLimits(50, 100, 1)
            .setValue(this.plugin.settings.quality)
            .setDynamicTooltip()
            .onChange(async (value) => {
              this.plugin.settings.quality = value;
              await this.plugin.saveData(this.plugin.settings);
            })
        );
    }

    new Setting(this.containerEl)
      .setName(t("toolbarHeading"))
      .setDesc(t("toolbarDesc"))
      .setHeading()
      .addButton((btn) =>
        btn.setButtonText(t("resetToolbar")).onClick(async () => {
          this.plugin.settings.toolbarOrder = DEFAULT_TOOLBAR_ORDER.slice();
          this.plugin.settings.hiddenButtons = [];
          await this.plugin.saveData(this.plugin.settings);
          this.plugin.refreshToolbars();
          this.display();
        })
      );

    const { ordered, hidden } = getOrderedToolbarActions(this.plugin.settings);
    const visibleActions = ordered.filter((a) => !a.electron || Platform.isDesktopApp);

    const listEl = this.containerEl.createDiv({ cls: "icr-settings-list" });
    let dragId = null;

    const clearDropIndicators = () => {
      listEl.querySelectorAll(".icr-settings-row").forEach((el) => {
        el.removeClass("is-drop-before");
        el.removeClass("is-drop-after");
      });
    };

    visibleActions.forEach((action) => {
      const isHidden = hidden.has(action.id);
      const row = listEl.createDiv({
        cls: `icr-settings-row${isHidden ? " is-hidden" : ""}`,
        attr: { draggable: "true", "data-action-id": action.id },
      });

      const grip = row.createSpan({ cls: "icr-drag-handle" });
      setIcon(grip, "grip-vertical");

      const ico = row.createSpan({ cls: "icr-settings-ico" });
      setIcon(ico, action.icon);

      row.createSpan({ text: t(action.label), cls: "icr-settings-label" });

      const controls = row.createDiv({ cls: "icr-settings-controls" });
      const toggle = controls.createEl("input", {
        cls: "icr-settings-toggle",
        attr: { type: "checkbox" },
      });
      toggle.checked = !isHidden;
      toggle.addEventListener("change", async () => {
        const nextHidden = new Set(this.plugin.settings.hiddenButtons || []);
        if (toggle.checked) nextHidden.delete(action.id);
        else nextHidden.add(action.id);
        this.plugin.settings.hiddenButtons = Array.from(nextHidden);
        await this.plugin.saveData(this.plugin.settings);
        this.plugin.refreshToolbars();
        this.display();
      });

      row.addEventListener("dragstart", (evt) => {
        dragId = action.id;
        row.addClass("is-dragging");
        if (evt.dataTransfer) {
          evt.dataTransfer.effectAllowed = "move";
          evt.dataTransfer.setData("text/plain", action.id);
        }
      });

      row.addEventListener("dragend", () => {
        dragId = null;
        row.removeClass("is-dragging");
        clearDropIndicators();
      });

      row.addEventListener("dragover", (evt) => {
        if (!dragId || dragId === action.id) return;
        evt.preventDefault();
        if (evt.dataTransfer) evt.dataTransfer.dropEffect = "move";
        clearDropIndicators();
        const rect = row.getBoundingClientRect();
        const after = evt.clientY > rect.top + rect.height / 2;
        row.addClass(after ? "is-drop-after" : "is-drop-before");
      });

      row.addEventListener("dragleave", () => {
        row.removeClass("is-drop-before");
        row.removeClass("is-drop-after");
      });

      row.addEventListener("drop", async (evt) => {
        evt.preventDefault();
        const fromId = dragId || evt.dataTransfer?.getData("text/plain");
        const dropAfter = row.hasClass("is-drop-after");
        clearDropIndicators();
        if (!fromId || fromId === action.id) return;

        const ids = visibleActions.map((a) => a.id);
        const fromIdx = ids.indexOf(fromId);
        let toIdx = ids.indexOf(action.id);
        if (fromIdx < 0 || toIdx < 0) return;

        ids.splice(fromIdx, 1);
        toIdx = ids.indexOf(action.id);
        ids.splice(dropAfter ? toIdx + 1 : toIdx, 0, fromId);

        this.plugin.settings.toolbarOrder = ids;
        await this.plugin.saveData(this.plugin.settings);
        this.plugin.refreshToolbars();
        this.display();
      });
    });
  }
}

module.exports = class ImageCopyRevealPlugin extends Plugin {
  async onload() {
    this.panel = null;
    this.converting = new Set();
    const saved = await this.loadData();
    this.settings = Object.assign({}, DEFAULT_SETTINGS, saved || {});
    this.addSettingTab(new ImageCopyRevealSettingTab(this.app, this));
    this.register(() => this.panel?.close());
    // Toolbars outlive the plugin, so take back everything added to them;
    // otherwise a reload leaves buttons wired to the old code behind.
    this.register(() => {
      const container = this.app.workspace.containerEl;
      container.querySelectorAll(".image-copy-reveal-action, .icr-image-caption, .icr-injected-actions").forEach((el) => el.remove());
      container.querySelectorAll("[data-image-copy-reveal-added]").forEach((el) => {
        delete el.dataset[MARK];
        delete el.dataset[MENU_MARK];
      });
    });
    this.registerEvent(this.app.workspace.on("active-leaf-change", () => this.panel?.close()));

    this.app.workspace.onLayoutReady(() => {
      this.decorateAll();
      this.observe();
    });

    for (const action of ACTIONS) {
      if (!action.command || (action.electron && !Platform.isDesktopApp)) continue;
      this.addCommand({
        id: action.id,
        name: t(action.command),
        icon: action.icon,
        checkCallback: (checking) => {
          const embedEl = this.targetEmbed();
          if (!embedEl) return false;
          if (!checking) action.run(this, embedEl);
          return true;
        },
      });
    }
  }

  /** Obsidian builds its toolbar lazily, so watch the workspace for it appearing. */
  observe() {
    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        if (mutation.type === "attributes" && mutation.target instanceof HTMLElement) {
          const embed = mutation.target.closest(".image-embed, .isg-item");
          if (embed) this.syncCaption(embed);
          continue;
        }
        for (const node of mutation.addedNodes) {
          if (!(node instanceof HTMLElement)) continue;
          if (node.classList.contains("embed-actions")) this.decorate(node);
          node.querySelectorAll(".embed-actions").forEach((el) => this.decorate(el));
          if (node.classList.contains("image-embed") || node.classList.contains("isg-item")) {
            this.ensureBlockActions(node);
            this.syncCaption(node);
          }
          node.querySelectorAll(".image-embed, .isg-item").forEach((el) => {
            this.ensureBlockActions(el);
            this.syncCaption(el);
          });
        }
      }
    });
    observer.observe(this.app.workspace.containerEl, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["alt"],
    });
    this.register(() => observer.disconnect());
  }

  /** The image under the mouse, or on mobile, the one tapped to select it. */
  targetEmbed() {
    const container = this.app.workspace.containerEl;
    return (
      container.querySelector(".image-embed:hover, .isg-item:hover") ??
      container.querySelector(".image-embed.is-selected")
    );
  }

  decorateAll() {
    const container = this.app.workspace.containerEl;
    container
      .querySelectorAll(".image-embed .embed-actions")
      .forEach((el) => this.decorate(el));
    container
      .querySelectorAll(".image-embed, .isg-item")
      .forEach((el) => {
        this.ensureBlockActions(el);
        this.syncCaption(el);
      });
  }

  /**
   * Images rendered inside custom visual blocks (Typing Toolbar columns/callout)
   * or Image Scroll Gallery (.isg-item) do not get Obsidian's Live Preview
   * .embed-actions bar. Inject a matching container so all actions work identically.
   */
  ensureBlockActions(embedEl) {
    const inVisualBlock = embedEl.classList.contains("image-embed") && !!embedEl.closest(".tt-vblock");
    const inGallery = embedEl.classList.contains("isg-item") && !!embedEl.querySelector("img");
    if (!inVisualBlock && !inGallery) return;
    if (embedEl.querySelector(".embed-actions")) return;
    const actionsEl = embedEl.createDiv({ cls: "embed-actions icr-injected-actions" });
    this.decorate(actionsEl);
  }

  /** Render or update the bottom-left caption overlay from the image embed's alt text. */
  syncCaption(embedEl) {
    const rawAlt = embedEl.getAttribute("alt") || embedEl.querySelector("img")?.getAttribute("alt") || "";
    const caption = extractCaption(rawAlt);
    const srcAttr = embedEl.getAttribute("src") || "";
    const file = resolveFile(this.app, embedEl);
    const isDefaultAlt =
      !caption ||
      caption === "Image" ||
      caption === srcAttr ||
      (file && (caption === file.name || caption === file.basename || caption === file.path));

    let badge = embedEl.querySelector(":scope > .icr-image-caption");
    if (isDefaultAlt) {
      badge?.remove();
      return;
    }
    if (!badge) {
      badge = embedEl.createDiv({ cls: "icr-image-caption" });
      badge.addEventListener("mousedown", (evt) => {
        evt.preventDefault();
        evt.stopPropagation();
      });
      badge.addEventListener("click", (evt) => {
        evt.preventDefault();
        evt.stopPropagation();
        this.openCaptionModal(embedEl);
      });
    }
    badge.setText(caption);
  }

  openImageEditor(embedEl) {
    const file = resolveFile(this.app, embedEl);
    if (!file) {
      new Notice(t("notInVault"));
      return;
    }
    new ImageEditorModal(this, file, embedEl).open();
  }

  openCaptionModal(embedEl) {
    const found = locateLink(this.app, embedEl);
    if (!found) {
      new Notice(t("notLocated"));
      return;
    }
    const current = linkCaption(found.text);
    new CaptionModal(this.app, current, (nextCaption) => {
      const again = locateLink(this.app, embedEl);
      if (!again) {
        new Notice(t("notLocated"));
        return;
      }
      const nextLink = setLinkCaption(again.text, nextCaption);
      if (nextLink !== again.text) {
        again.view.dispatch({
          changes: { from: again.from, to: again.to, insert: nextLink },
          userEvent: "input",
        });
      }
      window.setTimeout(() => {
        const refreshed = embedAt(again.view, again.from, again.from + nextLink.length) || embedEl;
        if (refreshed?.isConnected) this.syncCaption(refreshed);
      }, 60);
      new Notice(t(nextCaption ? "captionSaved" : "captionCleared"));
    }).open();
  }

  refreshToolbars() {
    this.app.workspace.iterateAllLeaves((leaf) => {
      const root = leaf.view?.containerEl;
      if (!root) return;
      root.querySelectorAll(".image-copy-reveal-action, .icr-injected-actions").forEach((el) => el.remove());
      root.querySelectorAll("[data-image-copy-reveal-added]").forEach((el) => {
        delete el.dataset[MARK];
        delete el.dataset[MENU_MARK];
      });
    });
    this.decorateAll();
  }

  decorate(actionsEl) {
    if (actionsEl.dataset[MARK]) return;
    // Only images: the same toolbar is used for PDF and Mermaid embeds.
    const embedEl = actionsEl.closest(".image-embed, .isg-item");
    if (!embedEl) return;
    actionsEl.dataset[MARK] = "1";

    if (Platform.isMobile) {
      // A phone has room for one button, so everything, Obsidian's own edit
      // button included, goes into a menu behind it.
      actionsEl.dataset[MENU_MARK] = "1";
      this.addButton(actionsEl, "more-horizontal", t("more"), (buttonEl) => this.showMenu(embedEl, buttonEl));
      return;
    }
    const { ordered, hidden } = getOrderedToolbarActions(this.settings);
    for (const action of ordered) {
      if (hidden.has(action.id)) continue;
      if (action.electron && !Platform.isDesktopApp) continue;
      this.addButton(actionsEl, action.icon, t(action.label), () => action.run(this, embedEl));
    }
  }

  showMenu(embedEl, buttonEl) {
    const menu = new Menu();
    for (const action of ACTIONS) {
      if (!action.menu || (action.electron && !Platform.isDesktopApp)) continue;
      if (action.available && !action.available(embedEl)) continue;
      menu.addItem((item) => {
        item.setTitle(t(action.label)).setIcon(action.icon).onClick(() => action.run(this, embedEl));
        if (action.warning) item.setWarning(true);
      });
    }
    // Anchored to the button rather than the tap, the way Obsidian's own view
    // actions do it. On a phone the menu becomes a bottom sheet either way.
    const rect = buttonEl.getBoundingClientRect();
    menu.showAtPosition({ x: rect.left, y: rect.bottom, width: rect.width, overlap: true, left: true });
  }

  openResizePanel(embedEl) {
    this.panel?.close();
    const found = locateLink(this.app, embedEl);
    if (!found) {
      new Notice(t("notLocated"));
      return;
    }
    this.panel = new ResizePanel(found, embedEl, (panel) => {
      if (this.panel === panel) this.panel = null;
    });
  }

  addButton(actionsEl, icon, tooltip, handler) {
    const el = actionsEl.createDiv("embed-action image-copy-reveal-action");
    setIcon(el, icon);
    setTooltip(el, tooltip, { placement: "top" });
    // Plain listeners on purpose: these buttons are created and thrown away
    // constantly, and registerDomEvent would hold a reference to every one of
    // them until unload.
    // Keep the editor's focus, so a tap does not bring up the keyboard.
    el.addEventListener("mousedown", (event) => event.preventDefault());
    el.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      handler(el);
    });
    return el;
  }
};
