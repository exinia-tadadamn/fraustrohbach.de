// ═══════════════════════════════════════════════════════════════
// Fractaloscope — Bedienoberfläche
// Rahmen ziehen (Kopien des Bildes), Bausteine stapeln (Verformungen),
// Farben mischen. Export in hoher Auflösung nur für angemeldete Nutzer.
// ═══════════════════════════════════════════════════════════════
(function () {
    'use strict';
    const C = window.FlameCore, P = window.FractalPresets;

    // ─── Sprache ───
    const I18N = {
        de: {
            title: 'Fractaloscope', docTitle: 'Fractaloscope | EXINIA',
            undo: 'Rückgängig', redo: 'Wiederholen', surprise: 'Überrasch mich', clean: 'Vorschau', cleanTitle: 'Vorschau: nur das Fraktal, ohne Rahmen-Linien und Knöpfe (z. B. für Bildschirmfotos)', cleanExit: 'Vorschau beenden (Esc)', share: 'Teilen', export: 'Export',
            close: 'Schließen', toggleFrames: 'Rahmen ein-/ausblenden', zoomIn: 'Hineinzoomen', zoomOut: 'Herauszoomen', fit: 'Ganzes Bild einpassen', center: 'Fraktal zentrieren (optische Mitte)', centered: 'Zentriert',
            aspectFree: 'Frei', aspectTitle: 'Bildformat der Bühne: so, wie Export und Video es zeigen',
            centerAll: 'Alle Momente zentrieren', centerAllDone: '{n} von {m} Momenten zentriert.', centerAllSkip: 'Nahaufnahmen bleiben, wie sie sind.',
            hint: 'Ziehen: verschieben · Umschalt + Ziehen: drehen · Mausrad/zwei Finger: zoomen · Griffe am Rahmen: formen',
            tabStart: 'Start', tabFrames: 'Rahmen', tabWhole: 'Gesamtbild', tabColor: 'Farbe',
            startLead: 'Wähle einen Ausgangspunkt und verwandle ihn – oder lass dich überraschen.',
            surpriseBig: 'Überrasch mich', emptyStart: 'Leere Leinwand',
            framesLead: 'Jeder Rahmen ist eine verkleinerte Kopie des ganzen Bildes. Das Fraktal entsteht, weil sich die Kopien immer wieder selbst kopieren. Bausteine verformen eine Kopie.',
            frame: 'Rahmen', addFrame: 'Rahmen hinzufügen', duplicate: 'Verdoppeln', remove: 'Entfernen', mirror: 'Spiegeln',
            size: 'Größe', rotation: 'Drehung', stretch: 'Streckung', weight: 'Häufigkeit', frameColor: 'Farbe im Verlauf',
            blocks: 'Bausteine', addBlock: 'Baustein', strength: 'Stärke', chooseBlock: 'Baustein wählen',
            handlesHelp: 'Im Bild: Mitte ziehen = verschieben · Ecke = drehen & skalieren · Seitengriffe = strecken & neigen',
            name: 'Name', namePh: 'Mein Fraktal', symmetry: 'Drehsymmetrie', symNone: 'keine', symFold: '{n}-fach',
            mirrorSym: 'Spiegelsymmetrie', colorSpeed: 'Farbwechsel', colorSpeedHelp: 'niedrig = weiche Verläufe, hoch = jeder Rahmen behält seine Farbe',
            view: 'Ansicht', fitBtn: 'Einpassen', zoom: 'Zoom', viewRot: 'Drehung des ganzen Bildes', rotationHelp: 'Auch direkt im Bild: Umschalt + Ziehen, mit zwei Fingern drehen oder die Dreh-Knöpfe am Bildrand.', rotLeft: 'Bild nach links drehen (15°)', rotRight: 'Bild nach rechts drehen (15°)',
            palettes: 'Paletten', gradient: 'Farbverlauf', gradientHelp: 'Punkte ziehen, antippen zum Umfärben', addStop: 'Farbpunkt', removeStop: 'Punkt entfernen', stopColor: 'Farbe des Punkts', stopNone: 'Farbpunkt anklicken zum Bearbeiten, nochmal klicken zum Abwählen',
            shift: 'Verschieben', brightness: 'Helligkeit', contrast: 'Leuchten', background: 'Hintergrund',
            exportTitle: 'Export', exportLockedTitle: 'Export für registrierte Nutzer',
            exportLocked: 'Erschaffen, erkunden und teilen kann jede:r. Hochaufgelöste Bilder speichern können angemeldete Nutzer.',
            login: 'Anmelden', format: 'Format', quality: 'Qualität', qDraft: 'Entwurf', qGood: 'Gut', qBest: 'Höchste',
            transparent: 'Hintergrund transparent', noBg: 'Kein Hintergrund (transparent)', videoBgNote: 'Videos können keinen durchsichtigen Hintergrund haben – sie nutzen die Hintergrundfarbe {c}.', exportBgNote: 'Gilt auch fürs Bild: ein-/ausschaltbar unter Farbe → Hintergrund.', adminPalEmpty: 'Noch keine Admin-Paletten. Importiere eine JSON-Datei oder speichere den Verlauf unten.', adminPalPh: 'Name der Admin-Palette', adminSave: 'Als Admin-Palette', adminImport: 'JSON importieren', adminExport: 'JSON sichern', adminImported: '{n} Admin-Paletten importiert', adminBadFile: 'Die Datei enthält keine gültigen Paletten.', frameHint: 'Der gestrichelte Rahmen im Bild zeigt den Ausschnitt.',
            start: 'Bild berechnen', cancel: 'Abbrechen', rendering: 'Berechne … {p} %', done: 'Fertig – Download gestartet.',
            linkCopied: 'Link kopiert', exportFailed: 'Export fehlgeschlagen (zu wenig Speicher?). Bitte kleineres Format wählen.',
            maxFrames: 'Höchstens {n} Rahmen', operator: 'Operator',
            fmtHd: 'Full HD', fmt4k: '4K', fmtPortrait: 'Hochformat (Shorts)', fmtSquare: 'Quadrat',
            tabVideo: 'Video', fmt720: '720p', fmtVertical: 'Hochformat',
            videoLead: 'Ein Video entsteht aus Momenten. Zwischen ihnen verwandelt sich das Fraktal, die Kamera fährt mit, und der Farbfluss läuft darüber. Alles lässt sich kombinieren.',
            moments: 'Momente', moment: 'Moment', noMoments: 'Noch keine Momente: Das Video zeigt dann das aktuelle Bild (z. B. nur mit Farbfluss).',
            addMoment: 'Jetzigen Zustand als Moment', zoomTrip: 'Zoom-Reise hierher',
            zoomTripHelp: 'Erst zum Ziel hineinzoomen, dann „Zoom-Reise hierher“: Das Video fährt vom Gesamtbild bis hierher.',
            morphHelp: 'Verwandlung: Moment setzen, Rahmen/Bausteine/Farben/Ansicht ändern, nächsten Moment setzen.',
            showMoment: 'Im Editor öffnen', updateMoment: 'Mit jetzigem Zustand ersetzen', moveUp: 'Nach vorne',
            colorFlow: 'Farbfluss', flowOff: 'aus', flowTurns: '{n} Umläufe',
            loop: 'Schleife (endet wie es beginnt)', pace: 'An den Momenten', bounce: 'Zoom-Puls an den Momenten', bounceOff: 'aus', paceFlow: 'Flüssig', paceEase: 'Anhalten', paceEven: 'Gleichmäßig',
            paceHelp: { flow: 'Gleitet ohne Halt durch alle Momente, wie eine Kamerafahrt.', ease: 'Wird an jedem Moment kurz langsamer und bleibt fast stehen.', even: 'Konstantes Tempo, die Richtung wechselt am Moment abrupt.' },
            duration: 'Dauer', fps: 'Bilder pro Sekunde', frames: '{n} Bilder',
            preview: 'Vorschau', stopPreview: 'Vorschau stoppen',
            renderVideo: 'Video berechnen', videoProgress: 'Bild {i} von {n} · noch ca. {eta}',
            videoDone: 'Video fertig – Download gestartet.', videoUnsupported: 'Dieser Browser kann keine Videos erzeugen. Bitte Chrome, Edge oder Safari verwenden.',
            videoFailed: 'Video fehlgeschlagen. Bitte kleineres Format oder kürzere Dauer wählen.',
            videoHint: 'Rechenzeit hängt vom Gerät ab. Full HD in „Gut“: etwa 1–2 Sekunden pro Bild.',
            queue: 'Warteschlange', queueAdd: 'Zur Warteschlange hinzufügen', queueStart: 'Warteschlange starten', queuePause: 'Nach diesem Video anhalten',
            queuePaused: 'Angehalten: Das laufende Video wird noch fertig, danach geht es erst nach „Warteschlange starten“ weiter.',
            qWait: 'wartet', qRun: 'läuft', qDone: 'fertig', qFail: 'fehlgeschlagen', qStopped: 'abgebrochen',
            qLoad: 'Momente in den Editor laden', qCont: 'Fortsetzung von diesem Video', qRetry: 'Nochmal einreihen', qUp: 'Nach vorne', qCancel: 'Dieses Video abbrechen',
            qClearDone: 'Fertige entfernen', qAdded: 'In der Warteschlange (Platz {n}).', qFull: 'Die Warteschlange ist voll (höchstens {n} Videos).',
            qLoadConfirm: 'Deine jetzigen {m} Momente durch die {n} Momente dieses Videos ersetzen?', qLoaded: 'Momente geladen. Du kannst sie ändern und als neues Video einreihen.',
            qHint: 'Während ein Video berechnet wird, kannst du weiterarbeiten: Momente setzen, ändern und weitere Videos einreihen. Sie laufen nacheinander, z. B. über Nacht. Den Tab offen lassen und den Ruhezustand des Computers ausschalten.',
            qFolder: 'Zielordner wählen', qFolderSet: 'Videos landen direkt im Ordner „{name}“.', qFolderHint: 'Mit Zielordner werden alle Videos direkt dort gespeichert, ohne Download-Nachfragen.',
            qDownloads: 'Videos landen im Download-Ordner. Der Browser fragt eventuell einmal, ob mehrere Downloads erlaubt sind.',
            qAllDone: 'Warteschlange fertig: {n} Video(s).', qLeave: 'Es werden noch Videos berechnet.', qSaved: 'Gespeichert: {name}',
            qInfo: '{fmt} · {d} s · {fps} fps · {q}', qMoments: '{n} Momente',
            qFolderChange: 'Zielordner ändern', qFolderAsk: 'Wohin sollen die Videos? Bitte einmal einen Ordner wählen, dann landen alle Videos ohne weitere Fragen dort.',
            qCollect: 'Dieser Browser kann keinen festen Zielordner benutzen und fragt eventuell bei jedem Download nach dem Ort. Darum sammelt das Fraktaloskop die fertigen Videos und lädt sie am Ende zusammen als eine ZIP-Datei herunter – nur eine Frage.',
            qCollectBtn: 'Gesammelte Videos herunterladen ({n})', qZipping: 'ZIP wird vorbereitet …', qZipDone: 'ZIP mit {n} Video(s) wird heruntergeladen.',
            qCollected: 'gesammelt', qLost: 'nicht mehr gespeichert',
            save: 'Speichern', myGallery: 'Meine Galerie', templates: 'Vorlagen', galleryEmpty: 'Noch nichts gespeichert. Über „Speichern“ oben landet dein Fraktal hier – nur das Rezept, das Bild entsteht jedes Mal neu.',
            galleryLoading: 'Lade Galerie …', galleryError: 'Galerie konnte nicht geladen werden.', used: '{n} von {max} Plätzen belegt', usedAdmin: '{n} Fraktale · Admin: ohne Grenze',
            saveTitle: 'In meiner Galerie speichern', contVideo: 'Fortsetzung', contHelp: 'Startet ein neues Video genau dort, wo dieses endet (Teil {n}). Gleiches Format und gleiche Bildrate wählen, dann lassen sich die Teile im Schnittprogramm nahtlos aneinanderhängen.', linkMoments: 'Dieser Link enthält ein Video ({n} Momente). Sollen deine jetzigen {m} Momente dadurch ersetzt werden?\n\nAbbrechen: Nur das Bild öffnen, deine Momente bleiben.', replaceMoments: 'Dieses Fraktal hat ein eigenes Video ({n} Momente). Sollen deine jetzigen {m} Momente dadurch ersetzt werden?\n\nAbbrechen: Nur das Bild öffnen, deine Momente bleiben.', zoomTripReplace: 'Die Zoom-Reise ersetzt deine jetzigen {m} Momente. Fortfahren?', contConfirm: 'Die bisherigen Momente werden durch das Ende dieses Videos ersetzt. Sie sind noch nicht berechnet und nicht in der Warteschlange. Trotzdem fortsetzen?', contDone: 'Teil {n}: beginnt am Ende von Teil {p}. Jetzt neue Momente hinzufügen.', part: 'teil',
            saveWithVideo: 'Video-Momente mitspeichern ({n})', saveNoVideo: 'Video-Momente mitspeichern (noch keine)', saveNew: 'Als neues Fraktal speichern',
            saveOver: 'Änderungen in „{name}“ speichern', saved: 'Gespeichert', deleted: 'Gelöscht', confirmDelete: '„{name}“ aus der Galerie löschen?',
            limitReached: 'Deine Galerie ist voll ({max} Fraktale). Lösche zuerst ein altes.', saveFailed: 'Speichern fehlgeschlagen.', opened: 'Geöffnet: {name}',
            untitled: 'Ohne Namen', hasVideo: 'mit Video-Momenten',
            myPalettes: 'Meine Paletten', adminPalettes: 'Admin-Paletten (nur für dich sichtbar)', presetPalettes: 'Fertige Paletten', myPalettesEmpty: 'Noch keine eigenen Paletten. Stell unten einen Verlauf zusammen und speichere ihn hier.',
            palettePh: 'Name der Palette', savePalette: 'Verlauf speichern', paletteSaved: 'Palette gespeichert', paletteExists: 'Diese Palette ist schon gespeichert',
            paletteDeleted: 'Palette gelöscht', confirmDeletePalette: 'Palette „{name}“ löschen?', paletteLimit: 'Höchstens {n} eigene Paletten',
            palettesLocal: 'Ohne Anmeldung nur in diesem Browser gespeichert. Angemeldet liegen sie in deinem Konto.', palettesAccount: 'In deinem Konto gespeichert',
        },
        en: {
            title: 'Fractaloscope', docTitle: 'Fractaloscope | EXINIA',
            undo: 'Undo', redo: 'Redo', surprise: 'Surprise me', clean: 'Preview', cleanTitle: 'Preview: just the fractal, without frame lines and buttons (e.g. for screenshots)', cleanExit: 'Exit preview (Esc)', share: 'Share', export: 'Export',
            close: 'Close', toggleFrames: 'Show/hide frames', zoomIn: 'Zoom in', zoomOut: 'Zoom out', fit: 'Fit whole image', center: 'Center the fractal (visual center)', centered: 'Centered',
            aspectFree: 'Free', aspectTitle: 'Stage format: exactly as export and video will show it',
            centerAll: 'Center all moments', centerAllDone: '{n} of {m} moments centered.', centerAllSkip: 'Close-ups stay as they are.',
            hint: 'Drag: pan · Shift + drag: rotate · Wheel/two fingers: zoom · Frame handles: shape',
            tabStart: 'Start', tabFrames: 'Frames', tabWhole: 'Whole', tabColor: 'Color',
            startLead: 'Pick a starting point and transform it – or let yourself be surprised.',
            surpriseBig: 'Surprise me', emptyStart: 'Empty canvas',
            framesLead: 'Each frame is a smaller copy of the whole image. The fractal appears because the copies keep copying themselves. Blocks bend a copy.',
            frame: 'Frame', addFrame: 'Add frame', duplicate: 'Duplicate', remove: 'Remove', mirror: 'Mirror',
            size: 'Size', rotation: 'Rotation', stretch: 'Stretch', weight: 'Frequency', frameColor: 'Color in gradient',
            blocks: 'Blocks', addBlock: 'Block', strength: 'Strength', chooseBlock: 'Choose a block',
            handlesHelp: 'In the image: drag center = move · corner = rotate & scale · side handles = stretch & tilt',
            name: 'Name', namePh: 'My fractal', symmetry: 'Rotational symmetry', symNone: 'none', symFold: '{n}-fold',
            mirrorSym: 'Mirror symmetry', colorSpeed: 'Color change', colorSpeedHelp: 'low = soft blends, high = each frame keeps its color',
            view: 'View', fitBtn: 'Fit', zoom: 'Zoom', viewRot: 'Rotate whole image', rotationHelp: 'Also right in the image: Shift + drag, twist with two fingers or the rotate buttons at the edge.', rotLeft: 'Rotate image left (15°)', rotRight: 'Rotate image right (15°)',
            palettes: 'Palettes', gradient: 'Gradient', gradientHelp: 'Drag points, tap to recolor', addStop: 'Color point', removeStop: 'Remove point', stopColor: 'Point color', stopNone: 'Click a color point to edit it, click again to deselect',
            shift: 'Shift', brightness: 'Brightness', contrast: 'Glow', background: 'Background',
            exportTitle: 'Export', exportLockedTitle: 'Export for registered users',
            exportLocked: 'Anyone can create, explore and share. Signed-in users can save high-resolution images.',
            login: 'Sign in', format: 'Format', quality: 'Quality', qDraft: 'Draft', qGood: 'Good', qBest: 'Best',
            transparent: 'Transparent background', noBg: 'No background (transparent)', videoBgNote: 'Videos cannot have a see-through background – they use the background colour {c}.', exportBgNote: 'Also applies to the image: switch it under Colour → Background.', adminPalEmpty: 'No admin palettes yet. Import a JSON file or save the gradient below.', adminPalPh: 'Admin palette name', adminSave: 'As admin palette', adminImport: 'Import JSON', adminExport: 'Back up JSON', adminImported: '{n} admin palettes imported', adminBadFile: 'The file contains no valid palettes.', frameHint: 'The dashed frame in the image shows the crop.',
            start: 'Render image', cancel: 'Cancel', rendering: 'Rendering … {p} %', done: 'Done – download started.',
            linkCopied: 'Link copied', exportFailed: 'Export failed (out of memory?). Please choose a smaller format.',
            maxFrames: 'At most {n} frames', operator: 'Operator',
            fmtHd: 'Full HD', fmt4k: '4K', fmtPortrait: 'Portrait (Shorts)', fmtSquare: 'Square',
            tabVideo: 'Video', fmt720: '720p', fmtVertical: 'Portrait',
            videoLead: 'A video is made of moments. Between them the fractal transforms, the camera travels along, and the color flow runs over it. Everything can be combined.',
            moments: 'Moments', moment: 'Moment', noMoments: 'No moments yet: the video then shows the current image (e.g. with color flow only).',
            addMoment: 'Current state as moment', zoomTrip: 'Zoom journey to here',
            zoomTripHelp: 'First zoom in to your target, then “Zoom journey to here”: the video travels from the whole image to this spot.',
            morphHelp: 'Transformation: set a moment, change frames/blocks/colors/view, set the next moment.',
            showMoment: 'Open in editor', updateMoment: 'Replace with current state', moveUp: 'Move earlier',
            colorFlow: 'Color flow', flowOff: 'off', flowTurns: '{n} cycles',
            loop: 'Loop (ends as it begins)', pace: 'At the moments', bounce: 'Zoom bounce at moments', bounceOff: 'off', paceFlow: 'Flowing', paceEase: 'Pause', paceEven: 'Even',
            paceHelp: { flow: 'Glides through all moments without stopping, like a camera move.', ease: 'Slows down at every moment and almost stops.', even: 'Constant speed, the direction changes abruptly at each moment.' },
            duration: 'Duration', fps: 'Frames per second', frames: '{n} frames',
            preview: 'Preview', stopPreview: 'Stop preview',
            renderVideo: 'Render video', videoProgress: 'Frame {i} of {n} · about {eta} left',
            videoDone: 'Video done – download started.', videoUnsupported: 'This browser cannot create videos. Please use Chrome, Edge or Safari.',
            videoFailed: 'Video failed. Please choose a smaller format or shorter duration.',
            videoHint: 'Render time depends on your device. Full HD at “Good”: about 1–2 seconds per frame.',
            queue: 'Queue', queueAdd: 'Add to queue', queueStart: 'Start queue', queuePause: 'Pause after this video',
            queuePaused: 'Paused: the running video will still finish, then the queue waits for “Start queue”.',
            qWait: 'waiting', qRun: 'rendering', qDone: 'done', qFail: 'failed', qStopped: 'cancelled',
            qLoad: 'Load moments into the editor', qCont: 'Continuation of this video', qRetry: 'Queue again', qUp: 'Move earlier', qCancel: 'Cancel this video',
            qClearDone: 'Remove finished', qAdded: 'Added to the queue (position {n}).', qFull: 'The queue is full (at most {n} videos).',
            qLoadConfirm: 'Replace your current {m} moments with the {n} moments of this video?', qLoaded: 'Moments loaded. You can change them and queue them as a new video.',
            qHint: 'While a video renders you can keep working: set and change moments and queue more videos. They render one after another, e.g. overnight. Keep the tab open and turn off your computer’s sleep mode.',
            qFolder: 'Choose target folder', qFolderSet: 'Videos are saved directly to the folder “{name}”.', qFolderHint: 'With a target folder, every video is saved straight there, without download prompts.',
            qDownloads: 'Videos go to your downloads folder. The browser may ask once whether multiple downloads are allowed.',
            qAllDone: 'Queue finished: {n} video(s).', qLeave: 'Videos are still rendering.', qSaved: 'Saved: {name}',
            qInfo: '{fmt} · {d} s · {fps} fps · {q}', qMoments: '{n} moments',
            qFolderChange: 'Change target folder', qFolderAsk: 'Where should the videos go? Choose a folder once and all videos land there without further questions.',
            qCollect: 'This browser cannot use a fixed target folder and may ask for a location on every download. So the Fractaloscope collects finished videos and downloads them together as one ZIP file at the end – just one question.',
            qCollectBtn: 'Download collected videos ({n})', qZipping: 'Preparing ZIP …', qZipDone: 'Downloading ZIP with {n} video(s).',
            qCollected: 'collected', qLost: 'no longer stored',
            save: 'Save', myGallery: 'My gallery', templates: 'Templates', galleryEmpty: 'Nothing saved yet. Use “Save” at the top to keep your fractal here – only the recipe is stored, the image is rebuilt each time.',
            galleryLoading: 'Loading gallery …', galleryError: 'Could not load the gallery.', used: '{n} of {max} slots used', usedAdmin: '{n} fractals · admin: no limit',
            saveTitle: 'Save to my gallery', contVideo: 'Continuation', contHelp: 'Starts a new video exactly where this one ends (part {n}). Use the same format and frame rate, then the parts join seamlessly in any video editor.', linkMoments: 'This link contains a video ({n} moments). Replace your current {m} moments with it?\n\nCancel: open only the image, your moments stay.', replaceMoments: 'This fractal has its own video ({n} moments). Replace your current {m} moments with it?\n\nCancel: open only the image, your moments stay.', zoomTripReplace: 'The zoom journey replaces your current {m} moments. Continue?', contConfirm: 'The current moments will be replaced by the end of this video. They have not been rendered or queued yet. Continue anyway?', contDone: 'Part {n}: starts at the end of part {p}. Now add new moments.', part: 'part',
            saveWithVideo: 'Also save video moments ({n})', saveNoVideo: 'Also save video moments (none yet)', saveNew: 'Save as new fractal',
            saveOver: 'Save changes to “{name}”', saved: 'Saved', deleted: 'Deleted', confirmDelete: 'Delete “{name}” from the gallery?',
            limitReached: 'Your gallery is full ({max} fractals). Delete an old one first.', saveFailed: 'Saving failed.', opened: 'Opened: {name}',
            untitled: 'Untitled', hasVideo: 'with video moments',
            myPalettes: 'My palettes', adminPalettes: 'Admin palettes (only visible to you)', presetPalettes: 'Ready-made palettes', myPalettesEmpty: 'No palettes of your own yet. Build a gradient below and save it here.',
            palettePh: 'Palette name', savePalette: 'Save gradient', paletteSaved: 'Palette saved', paletteExists: 'This palette is already saved',
            paletteDeleted: 'Palette deleted', confirmDeletePalette: 'Delete palette “{name}”?', paletteLimit: 'At most {n} palettes of your own',
            palettesLocal: 'Without signing in they are kept in this browser only. Signed in, they are stored in your account.', palettesAccount: 'Stored in your account',
        },
    };
    const VAR_NAMES = {
        de: { linear: 'Glatt', swirl: 'Wirbel', spherical: 'Umstülpen', sinusoidal: 'Welle', julia: 'Zwilling', heart: 'Herz', disc: 'Scheibe', spiral: 'Spirale', horseshoe: 'Hufeisen', polar: 'Polar', bubble: 'Blase', fisheye: 'Fischauge', fold: 'Falten', cylinder: 'Säule' },
        en: { linear: 'Plain', swirl: 'Swirl', spherical: 'Inside-out', sinusoidal: 'Wave', julia: 'Twin', heart: 'Heart', disc: 'Disc', spiral: 'Spiral', horseshoe: 'Horseshoe', polar: 'Polar', bubble: 'Bubble', fisheye: 'Fisheye', fold: 'Fold', cylinder: 'Pillar' },
    };
    let lang = 'de';
    try { lang = localStorage.getItem('fraktaloskop_lang') || ((navigator.language || 'de').toLowerCase().startsWith('de') ? 'de' : 'en'); } catch (_) { /* ignore */ }
    if (!I18N[lang]) lang = 'de';
    function t(k, vars) {
        let s = (I18N[lang] && I18N[lang][k]) || I18N.de[k] || k;
        if (vars) for (const [a, b] of Object.entries(vars)) s = s.replace('{' + a + '}', b);
        return s;
    }
    const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

    // ─── Zustand ───
    const MAX_FRAMES = 8;
    const S = { recipe: null, sel: 0, history: [], hi: -1, user: null, showFrames: true, tab: 'frames', stopSel: -1, exporting: null, exportFmt: '4k', exportQ: 'good', addingBlock: false, adminPalettes: [] };
    const $ = (id) => document.getElementById(id);
    const stage = $('stage'), img = $('img'), ov = $('overlay'), panel = $('panel');
    const ictx = img.getContext('2d'), octx = ov.getContext('2d');
    const buf = document.createElement('canvas'), bctx = buf.getContext('2d');

    // ─── Rezept prüfen (auch für fremde Links) ───
    const num = (v, d, lo, hi) => { v = +v; if (!isFinite(v)) v = d; return Math.min(hi, Math.max(lo, v)); };
    const MAX_STOPS = 32; // Farbpunkte pro Verlauf (normal bis 16 hinzufügbar, Admins bis 32)
    function sanitize(r) {
        r = r && typeof r === 'object' ? r : {};
        const frames = (Array.isArray(r.frames) ? r.frames : []).slice(0, MAX_FRAMES).map((f) => {
            const vars = {};
            if (f && f.vars && typeof f.vars === 'object') {
                for (const [k, w] of Object.entries(f.vars)) if (C.VAR_INDEX[k] !== undefined) vars[k] = num(w, 0, -2, 2);
            }
            if (!Object.keys(vars).length) vars.linear = 1;
            return {
                a: num(f.a, 0.5, -5, 5), b: num(f.b, 0, -5, 5), c: num(f.c, 0, -5, 5), d: num(f.d, 0.5, -5, 5),
                e: num(f.e, 0, -20, 20), f: num(f.f, 0, -20, 20),
                weight: num(f.weight, 1, 0.01, 10), color: num(f.color, 0, 0, 1), vars,
            };
        });
        const sym = r.symmetry || {};
        const look = r.look || {};
        let pal = Array.isArray(look.palette) ? look.palette.slice(0, MAX_STOPS).filter((s) => Array.isArray(s) && /^#[0-9a-f]{6}$/i.test(s[1])).map((s) => [num(s[0], 0, 0, 1), s[1]]) : [];
        if (pal.length < 2) pal = P.PALETTES[0].stops.map((s) => s.slice());
        const view = r.view || {};
        return {
            name: typeof r.name === 'string' ? r.name.slice(0, 60) : '',
            frames,
            symmetry: { rotate: Math.round(num(sym.rotate, 1, 1, 12)), mirror: !!sym.mirror },
            colorSpeed: num(r.colorSpeed, 0.5, 0.05, 1),
            view: { cx: num(view.cx, 0, -1e3, 1e3), cy: num(view.cy, 0, -1e3, 1e3), zoom: num(view.zoom, 1, 0.01, 1e5), rot: num(view.rot, 0, -3600, 3600) },
            look: {
                palette: pal,
                brightness: num(look.brightness, 1.1, 0.2, 4), contrast: num(look.contrast, 2.2, 1, 6),
                bg: /^#[0-9a-f]{6}$/i.test(look.bg || '') ? look.bg : '#020617', offset: num(look.offset, 0, 0, 1),
                // nur wenn an, damit bestehende Links und Momente gleich bleiben
                ...(look.transparent === true ? { transparent: true } : {}),
            },
        };
    }

    // ─── Teilen-Link (Rezept steckt im #-Teil der Adresse) ───
    function encodeRecipe(r) { return encodeObj(r); }
    function encodeObj(r) {
        const json = JSON.stringify(r, (k, v) => (typeof v === 'number' ? Math.round(v * 10000) / 10000 : v));
        const bytes = new TextEncoder().encode(json);
        let bin = ''; bytes.forEach((b) => { bin += String.fromCharCode(b); });
        return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    }
    function decodeObj(s) {
        try {
            const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/'));
            const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
            return JSON.parse(new TextDecoder().decode(bytes));
        } catch (_) { return null; }
    }
    function decodeRecipe(s) { const o = decodeObj(s); return o ? sanitize(o) : null; }
    // Adresse: #r=<Rezept> und, wenn es Video-Einstellungen gibt, &a=<Animation>
    function buildHash() {
        let h = '#r=' + encodeRecipe(S.recipe);
        if (S.anim && (S.anim.moments.length || S.anim.cycles)) h += '&a=' + encodeObj(animForStore(S.anim));
        return h;
    }
    function shareUrl() { return location.href.split('#')[0] + buildHash(); }
    let hashTimer = null;
    function updateHash() {
        clearTimeout(hashTimer);
        hashTimer = setTimeout(() => { try { history.replaceState(null, '', buildHash()); } catch (_) { /* ignore */ } }, 300);
    }

    // ─── Verlauf (Rückgängig) ───
    let saveTimer = null;
    function commit() {
        const json = JSON.stringify(S.recipe);
        if (S.history[S.hi] === json) return;
        S.history = S.history.slice(0, S.hi + 1);
        S.history.push(json);
        if (S.history.length > 100) S.history.shift();
        S.hi = S.history.length - 1;
        updateUndo();
        updateHash();
        clearTimeout(saveTimer);
        saveTimer = setTimeout(() => {
            try { localStorage.setItem('fraktaloskop_last', json); } catch (_) { /* ignore */ }
        }, 300);
    }
    function restore(i) {
        if (i < 0 || i >= S.history.length) return;
        S.hi = i;
        S.recipe = JSON.parse(S.history[i]);
        S.sel = Math.min(S.sel, S.recipe.frames.length - 1);
        updateUndo(); fullRefresh();
        updateHash();
    }
    function updateUndo() { $('btn-undo').disabled = S.hi <= 0; $('btn-redo').disabled = S.hi >= S.history.length - 1; }

    // ─── Rendern (Worker) ───
    const worker = new Worker('js/flame-worker.js');
    let renderId = 0, rafPending = false, pendingFast = false, lut = C.paletteLut(null);
    worker.onmessage = (e) => {
        const m = e.data;
        if (m.type !== 'frame' || m.id !== renderId) return;
        if (buf.width !== m.w || buf.height !== m.h) { buf.width = m.w; buf.height = m.h; }
        bctx.putImageData(new ImageData(new Uint8ClampedArray(m.pixels), m.w, m.h), 0, 0);
        ictx.imageSmoothingEnabled = true;
        ictx.imageSmoothingQuality = 'high';
        ictx.clearRect(0, 0, img.width, img.height);
        ictx.drawImage(buf, 0, 0, img.width, img.height);
        $('progress').style.width = (m.done >= m.target ? 0 : Math.round(100 * m.done / m.target)) + '%';
    };
    function sendLook() {
        const L = S.recipe.look;
        lut = C.paletteLut(L.palette);
        worker.postMessage({ type: 'look', look: L, stops: L.palette });
        img.classList.toggle('checker', !!L.transparent); // Schachbrett zeigt den durchsichtigen Hintergrund
    }
    function requestRender(fast) {
        pendingFast = !!fast;
        if (rafPending) return;
        rafPending = true;
        requestAnimationFrame(() => {
            rafPending = false;
            const w = VW, h = VH;
            if (!w || !h) return;
            const f = pendingFast ? 0.5 : Math.min(window.devicePixelRatio || 1, S.clean ? 2 : 1.5);
            renderId++;
            const rec = S.previewRecipe || S.recipe;
            worker.postMessage({ type: 'render', id: renderId, recipe: rec, look: rec.look, w: Math.max(32, Math.round(w * f)), h: Math.max(32, Math.round(h * f)), spp: pendingFast ? 5 : (S.clean ? 80 : 40) });
        });
        drawOverlay();
    }
    // ─── Bildformat der Bühne ───
    // „Frei“ nutzt die ganze Bühne; sonst zeigt die Bühne genau das Seitenverhältnis von Export/Video.
    const ASPECTS = { free: 0, '16:9': 16 / 9, '9:16': 9 / 16, '1:1': 1 };
    const ASPECT_OF_EXPORT = { hd: '16:9', '4k': '16:9', portrait: '9:16', square: '1:1' };
    const ASPECT_OF_VIDEO = { hd720: '16:9', hd: '16:9', '4k': '16:9', vertical: '9:16', square: '1:1' };
    S.aspect = 'free';
    try { const a = localStorage.getItem('fraktaloskop_aspect'); if (a && a in ASPECTS) S.aspect = a; } catch (_) { /* ignore */ }
    let VW = 1, VH = 1;
    function layoutView() {
        const sw = stage.clientWidth, sh = stage.clientHeight, A = ASPECTS[S.aspect];
        let w = sw, h = sh, l = 0, tp = 0;
        if (A && sw && sh) {
            const pad = 12, aw = Math.max(1, sw - 2 * pad), ah = Math.max(1, sh - 2 * pad);
            if (aw / ah > A) { h = ah; w = ah * A; } else { w = aw; h = aw / A; }
            w = Math.round(w); h = Math.round(h);
            l = Math.round((sw - w) / 2); tp = Math.round((sh - h) / 2);
        }
        for (const c of [img, ov]) Object.assign(c.style, { left: l + 'px', top: tp + 'px', width: w + 'px', height: h + 'px' });
        img.style.outline = A ? '1px solid rgba(100,116,139,.45)' : 'none';
        VW = w || 1; VH = h || 1;
    }
    function renderAspectBar() {
        const bar = $('aspect-bar');
        if (!bar) return;
        bar.title = t('aspectTitle');
        bar.innerHTML = Object.keys(ASPECTS).map((a) => `<button data-aspect="${a}" class="px-2 py-1 text-[10px] font-mono uppercase tracking-wider border ${S.aspect === a ? 'border-neon-cyan text-neon-cyan bg-[#020617]/90' : 'border-slate-700 text-slate-400 bg-[#020617]/80 hover:text-white'}">${a === 'free' ? t('aspectFree') : a}</button>`).join('');
    }
    $('aspect-bar').addEventListener('click', (e) => { const b = e.target.closest('[data-aspect]'); if (b) setAspect(b.dataset.aspect); });
    // Bühne, Export- und Videoformat passen immer zusammen
    function setAspect(a) {
        if (!(a in ASPECTS)) return;
        const changed = a !== S.aspect;
        S.aspect = a;
        try { localStorage.setItem('fraktaloskop_aspect', a); } catch (_) { /* ignore */ }
        const exp = { '16:9': ['hd', '4k'], '9:16': ['portrait'], '1:1': ['square'] }[a];
        if (exp && !exp.includes(S.exportFmt)) S.exportFmt = a === '16:9' ? '4k' : exp[0];
        const vid = { '16:9': ['hd720', 'hd', '4k'], '9:16': ['vertical'], '1:1': ['square'] }[a];
        if (vid && S.anim && !vid.includes(S.anim.fmt)) { S.anim.fmt = a === '16:9' ? 'hd' : vid[0]; saveAnim(); }
        renderAspectBar();
        if (changed) resize(); else drawOverlay();
        renderPanelIf('video');
        if (!$('export-modal').classList.contains('hidden')) renderExport();
    }
    function resize() {
        const dpr = window.devicePixelRatio || 1;
        layoutView();
        const w = VW, h = VH;
        for (const c of [img, ov]) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
        octx.setTransform(dpr, 0, 0, dpr, 0, 0);
        requestRender(false);
    }

    // ─── Welt ↔ Bildschirm ───
    function cam() {
        const w = VW, h = VH, v = (S.previewRecipe || S.recipe).view;
        return camOf(v, w, h);
    }
    function camOf(v, w, h) {
        const a = (+v.rot || 0) * Math.PI / 180;
        return { w, h, cx: v.cx, cy: v.cy, rot: +v.rot || 0, cos: Math.cos(a), sin: Math.sin(a), scale: Math.min(w, h) * v.zoom / 4 };
    }
    // Bildschirm ↔ Welt, mit Drehung des ganzen Bildes (rot, Grad gegen den Uhrzeigersinn)
    const toScreen = (k, x, y) => {
        const dx = x - k.cx, dy = y - k.cy;
        return [k.w / 2 + (dx * k.cos - dy * k.sin) * k.scale, k.h / 2 - (dx * k.sin + dy * k.cos) * k.scale];
    };
    // Bildschirm-Verschiebung (Pixel) → Welt-Verschiebung
    const vecToWorld = (k, dxs, dys) => {
        const rx = dxs / k.scale, ry = -dys / k.scale;
        return [rx * k.cos + ry * k.sin, -rx * k.sin + ry * k.cos];
    };
    const toWorld = (k, sx, sy) => { const [dx, dy] = vecToWorld(k, sx - k.w / 2, sy - k.h / 2); return [k.cx + dx, k.cy + dy]; };
    // Ansicht so setzen, dass der Weltpunkt (wx, wy) am Bildschirmpunkt (sx, sy) liegt
    function viewWithAnchor(w, h, zoom, rot, wx, wy, sx, sy) {
        const k = camOf({ cx: 0, cy: 0, zoom, rot }, w, h);
        const [dx, dy] = vecToWorld(k, sx - w / 2, sy - h / 2);
        return { zoom, rot, cx: wx - dx, cy: wy - dy };
    }
    const fpt = (f, u, v) => [f.a * u + f.b * v + f.e, f.c * u + f.d * v + f.f];
    // Rahmenfarbe aus dem Verlauf, aufgehellt, damit sie auf dunklem Grund sichtbar bleibt
    function frameRgb(f) {
        const i = Math.min(255, Math.max(0, Math.round(((f.color + S.recipe.look.offset) % 1) * 255))) * 3;
        let r = lut[i], g = lut[i + 1], b = lut[i + 2];
        const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
        if (lum < 140) { const k = (140 - lum) / 140 * 0.6; r += (255 - r) * k; g += (255 - g) * k; b += (255 - b) * k; }
        return `rgb(${r | 0},${g | 0},${b | 0})`;
    }

    // ─── Rahmen-Overlay ───
    function drawOverlay() {
        const k = cam();
        octx.clearRect(0, 0, k.w, k.h);
        if (S.clean) return;
        if (S.exportFrame) drawExportFrame(k, exportSize());
        else if (S.tab === 'video' && S.user) drawExportFrame(k, videoSize());
        if (!S.showFrames || S.previewRecipe || S.clean) return;
        S.recipe.frames.forEach((f, i) => {
            const sel = i === S.sel;
            const col = frameRgb(f);
            const pts = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => toScreen(k, ...fpt(f, u, v)));
            octx.save();
            octx.beginPath();
            pts.forEach((p, j) => (j ? octx.lineTo(p[0], p[1]) : octx.moveTo(p[0], p[1])));
            octx.closePath();
            octx.strokeStyle = col;
            octx.lineWidth = sel ? 2 : 1;
            octx.globalAlpha = sel ? 0.95 : 0.55;
            if (!sel) octx.setLineDash([5, 5]);
            octx.shadowColor = 'rgba(0,0,0,.9)'; octx.shadowBlur = 3;
            octx.stroke();
            if (sel) { octx.globalAlpha = 0.07; octx.fillStyle = col; octx.fill(); }
            octx.restore();
            const c = toScreen(k, f.e, f.f);
            if (sel) {
                const px = toScreen(k, ...fpt(f, 1, 0)), py = toScreen(k, ...fpt(f, 0, 1)), pc = toScreen(k, ...fpt(f, 1, 1));
                octx.save();
                octx.strokeStyle = col; octx.lineWidth = 1.5; octx.globalAlpha = 0.9;
                octx.beginPath(); octx.moveTo(c[0], c[1]); octx.lineTo(px[0], px[1]); octx.moveTo(c[0], c[1]); octx.lineTo(py[0], py[1]); octx.stroke();
                octx.restore();
                handle(px, 'square', col); handle(py, 'diamond', col); handle(pc, 'ring', col); handle(c, 'dot', col, i + 1);
            } else {
                handle(c, 'small', col, i + 1);
            }
        });
    }
    function handle(p, kind, col, label) {
        const [x, y] = p;
        octx.save();
        octx.shadowColor = 'rgba(0,0,0,.8)'; octx.shadowBlur = 4;
        octx.fillStyle = '#020617'; octx.strokeStyle = col; octx.lineWidth = 2;
        octx.beginPath();
        if (kind === 'square') octx.rect(x - 6, y - 6, 12, 12);
        else if (kind === 'diamond') { octx.moveTo(x, y - 8); octx.lineTo(x + 8, y); octx.lineTo(x, y + 8); octx.lineTo(x - 8, y); octx.closePath(); }
        else if (kind === 'ring') { octx.arc(x, y, 8, 0, Math.PI * 2); octx.moveTo(x + 3, y); octx.arc(x, y, 3, 0, Math.PI * 2); }
        else octx.arc(x, y, kind === 'small' ? 8 : 11, 0, Math.PI * 2);
        octx.fill(); octx.stroke();
        if (label) {
            octx.shadowBlur = 0; octx.fillStyle = col; octx.font = '600 11px Inter, sans-serif';
            octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillText(String(label), x, y + 0.5);
        }
        octx.restore();
    }
    function exportSize() {
        return { hd: [1920, 1080], '4k': [3840, 2160], portrait: [2160, 3840], square: [3000, 3000] }[S.exportFmt] || [3840, 2160];
    }
    function drawExportFrame(k, size) {
        const [ew, eh] = size;
        const A = ew / eh, short = Math.min(k.w, k.h);
        if (Math.abs(A - k.w / k.h) < 0.01) return; // Bühne hat schon genau dieses Format
        let rw, rh;
        if (A >= 1) { rh = short; rw = short * A; } else { rw = short; rh = short / A; }
        octx.save();
        octx.fillStyle = 'rgba(2,6,23,.55)';
        octx.beginPath(); octx.rect(0, 0, k.w, k.h); octx.rect((k.w - rw) / 2, (k.h - rh) / 2, rw, rh); octx.fill('evenodd');
        octx.setLineDash([6, 4]); octx.strokeStyle = '#06b6d4'; octx.lineWidth = 1.5;
        octx.strokeRect((k.w - rw) / 2, (k.h - rh) / 2, rw, rh);
        octx.restore();
    }

    // ─── Zeigen, Ziehen, Zoomen ───
    const pointers = new Map();
    let drag = null;
    function hitTest(sx, sy) {
        const k = cam();
        const fr = S.recipe.frames;
        const near = (p, r) => Math.hypot(p[0] - sx, p[1] - sy) <= r;
        const R = matchMedia('(pointer: coarse)').matches ? 20 : 12;
        if (S.showFrames && !S.clean && fr[S.sel]) {
            const f = fr[S.sel];
            if (near(toScreen(k, ...fpt(f, 1, 1)), R)) return { kind: 'corner', i: S.sel };
            if (near(toScreen(k, ...fpt(f, 1, 0)), R)) return { kind: 'xaxis', i: S.sel };
            if (near(toScreen(k, ...fpt(f, 0, 1)), R)) return { kind: 'yaxis', i: S.sel };
            if (near(toScreen(k, f.e, f.f), R)) return { kind: 'move', i: S.sel };
        }
        if (!S.showFrames || S.clean) return null;
        for (let i = fr.length - 1; i >= 0; i--) if (i !== S.sel && near(toScreen(k, fr[i].e, fr[i].f), R)) return { kind: 'move', i };
        const [wx, wy] = toWorld(k, sx, sy);
        const order = [S.sel, ...fr.map((_, i) => i).filter((i) => i !== S.sel)];
        for (const i of order) {
            const f = fr[i]; if (!f) continue;
            const det = f.a * f.d - f.b * f.c;
            if (Math.abs(det) < 1e-9) continue;
            const dx = wx - f.e, dy = wy - f.f;
            const u = (f.d * dx - f.b * dy) / det, v = (-f.c * dx + f.a * dy) / det;
            if (Math.abs(u) <= 1 && Math.abs(v) <= 1) return { kind: 'move', i };
        }
        return null;
    }
    function localXY(e) { const r = ov.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }

    ov.addEventListener('pointerdown', (e) => {
        stopPreview();
        ov.setPointerCapture(e.pointerId);
        const [sx, sy] = localXY(e);
        pointers.set(e.pointerId, [sx, sy]);
        if (pointers.size === 2) {
            const [p1, p2] = [...pointers.values()];
            drag = { kind: 'pinch', dist: Math.hypot(p1[0] - p2[0], p1[1] - p2[1]), ang: Math.atan2(p2[1] - p1[1], p2[0] - p1[0]), mid: [(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2], view: Object.assign({}, S.recipe.view) };
            return;
        }
        const hit = hitTest(sx, sy);
        if (hit) {
            if (S.sel !== hit.i) { S.sel = hit.i; renderPanel(); }
            const f = S.recipe.frames[hit.i];
            drag = { kind: hit.kind, i: hit.i, start: [sx, sy], orig: Object.assign({}, f), moved: false };
        } else if (e.shiftKey) {
            // Umschalt + Ziehen: ganzes Bild um die Bildmitte drehen
            drag = { kind: 'spin', start: [sx, sy], ang: Math.atan2(sy - VH / 2, sx - VW / 2), view: Object.assign({}, S.recipe.view), moved: false };
        } else {
            drag = { kind: 'pan', start: [sx, sy], view: Object.assign({}, S.recipe.view), moved: false };
        }
        ov.classList.add('dragging');
        drawOverlay();
    });
    ov.addEventListener('pointermove', (e) => {
        const [sx, sy] = localXY(e);
        if (pointers.has(e.pointerId)) pointers.set(e.pointerId, [sx, sy]);
        if (!drag) {
            const hit = hitTest(sx, sy);
            ov.style.cursor = !hit ? 'grab' : hit.kind === 'move' ? 'move' : 'crosshair';
            return;
        }
        const k = cam();
        if (drag.kind === 'pinch') {
            if (pointers.size < 2) return;
            const [p1, p2] = [...pointers.values()];
            const dist = Math.hypot(p1[0] - p2[0], p1[1] - p2[1]);
            const mid = [(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2];
            const v0 = drag.view;
            const anchor = toWorld(camOf(v0, k.w, k.h), ...drag.mid);
            const zoom = num(v0.zoom * dist / Math.max(1, drag.dist), 1, 0.01, 1e5);
            // Zwei Finger drehen: das Bild dreht mit den Fingern mit
            let da = Math.atan2(p2[1] - p1[1], p2[0] - p1[0]) - drag.ang;
            da -= 2 * Math.PI * Math.round(da / (2 * Math.PI));
            const rot = (+v0.rot || 0) - da * 180 / Math.PI;
            S.recipe.view = viewWithAnchor(k.w, k.h, zoom, rot, anchor[0], anchor[1], mid[0], mid[1]);
            requestRender(true);
            return;
        }
        const dxs = sx - drag.start[0], dys = sy - drag.start[1];
        if (Math.hypot(dxs, dys) > 2) drag.moved = true;
        if (!drag.moved) return;
        if (drag.kind === 'pan') {
            const v = drag.view, [dx, dy] = vecToWorld(camOf(v, k.w, k.h), dxs, dys);
            S.recipe.view = Object.assign({}, v, { cx: v.cx - dx, cy: v.cy - dy });
            requestRender(true);
            return;
        }
        if (drag.kind === 'spin') {
            let da = Math.atan2(sy - VH / 2, sx - VW / 2) - drag.ang;
            da -= 2 * Math.PI * Math.round(da / (2 * Math.PI));
            setRotation((+drag.view.rot || 0) - da * 180 / Math.PI, true);
            return;
        }
        const f = S.recipe.frames[drag.i], o = drag.orig;
        const [wx, wy] = toWorld(k, sx, sy);
        if (drag.kind === 'move') {
            const [dx, dy] = vecToWorld(k, dxs, dys);
            f.e = o.e + dx; f.f = o.f + dy;
        } else if (drag.kind === 'xaxis') {
            f.a = wx - o.e; f.c = wy - o.f;
        } else if (drag.kind === 'yaxis') {
            f.b = wx - o.e; f.d = wy - o.f;
        } else if (drag.kind === 'corner') {
            // Drehen + gleichmäßig skalieren um die Mitte (komplexe Multiplikation)
            const v0x = o.a + o.b, v0y = o.c + o.d;
            const v1x = wx - o.e, v1y = wy - o.f;
            const den = v0x * v0x + v0y * v0y || 1e-9;
            const qr = (v1x * v0x + v1y * v0y) / den, qi = (v1y * v0x - v1x * v0y) / den;
            f.a = qr * o.a - qi * o.c; f.c = qi * o.a + qr * o.c;
            f.b = qr * o.b - qi * o.d; f.d = qi * o.b + qr * o.d;
        }
        requestRender(true);
        syncFrameSliders();
    });
    function endPointer(e) {
        pointers.delete(e.pointerId);
        if (!drag) return;
        if (drag.kind === 'pinch' && pointers.size > 0) { drag = null; return; }
        const changed = drag.kind === 'pinch' || drag.moved;
        drag = null;
        ov.classList.remove('dragging');
        if (changed) { commit(); requestRender(false); renderPanelIf('frames', 'whole'); }
        else drawOverlay();
    }
    ov.addEventListener('pointerup', endPointer);
    ov.addEventListener('pointercancel', endPointer);

    let wheelTimer = null;
    ov.addEventListener('wheel', (e) => {
        e.preventDefault();
        const [sx, sy] = localXY(e);
        zoomAt(sx, sy, Math.exp(-e.deltaY * (e.deltaMode === 1 ? 0.05 : 0.0015)), true);
        clearTimeout(wheelTimer);
        wheelTimer = setTimeout(() => { commit(); requestRender(false); renderPanelIf('whole'); }, 250);
    }, { passive: false });
    function zoomAt(sx, sy, factor, fast) {
        const k = cam();
        const [wx, wy] = toWorld(k, sx, sy);
        const zoom = num(S.recipe.view.zoom * factor, 1, 0.01, 1e5);
        S.recipe.view = viewWithAnchor(k.w, k.h, zoom, k.rot, wx, wy, sx, sy);
        requestRender(fast);
    }
    // Ganzes Bild drehen (um die Bildmitte; die Rahmen bleiben, nur die Ansicht dreht sich)
    function setRotation(deg, fast) {
        S.recipe.view = Object.assign({}, S.recipe.view, { rot: num(deg, 0, -3600, 3600) });
        requestRender(fast);
        const out = panel.querySelector('[data-k="rot"]');
        if (out) { out.value = wrapDeg(S.recipe.view.rot); const o = out.parentElement.querySelector('output'); if (o) o.textContent = Math.round(wrapDeg(S.recipe.view.rot)) + '°'; }
    }
    const wrapDeg = (d) => { d = ((d + 180) % 360 + 360) % 360 - 180; return Math.abs(d) < 1e-9 ? 0 : d; };
    function fitView() {
        S.recipe.view = C.fitView(S.recipe, VW / VH);
    }

    // ─── Rahmen-Größen (anschaulich) ───
    function frameMetrics(f) {
        const l1 = Math.hypot(f.a, f.c), l2 = Math.hypot(f.b, f.d);
        return { size: Math.sqrt(Math.abs(f.a * f.d - f.b * f.c)), rot: Math.atan2(f.c, f.a) * 180 / Math.PI, stretch: l2 > 1e-9 ? l1 / l2 : 1 };
    }
    function setSize(f, s) {
        const cur = frameMetrics(f).size;
        const k = cur > 1e-6 ? s / cur : 1;
        if (cur <= 1e-6) { const m = frameMetrics(f); f.a = s; f.c = 0; f.b = 0; f.d = s; setRot(f, m.rot); return; }
        f.a *= k; f.b *= k; f.c *= k; f.d *= k;
    }
    function setRot(f, deg) {
        const d = (deg - frameMetrics(f).rot) * Math.PI / 180, co = Math.cos(d), si = Math.sin(d);
        const a = f.a * co - f.c * si, c = f.a * si + f.c * co, b = f.b * co - f.d * si, dd = f.b * si + f.d * co;
        f.a = a; f.c = c; f.b = b; f.d = dd;
    }
    function setStretch(f, st) {
        const l1 = Math.hypot(f.a, f.c), l2 = Math.hypot(f.b, f.d);
        if (l1 < 1e-9 || l2 < 1e-9) return;
        const g = Math.sqrt(l1 * l2), r = Math.sqrt(st);
        const k1 = g * r / l1, k2 = g / r / l2;
        f.a *= k1; f.c *= k1; f.b *= k2; f.d *= k2;
    }

    // ─── Werkzeugleiste ───
    function setTab(tab) {
        if (tab === 'video' && !S.user) tab = 'frames';
        if (S.tab === 'video' && tab !== 'video') stopPreview();
        S.tab = tab;
        if (tab === 'video' && S.anim) setAspect(S.aspect === 'free' ? ASPECT_OF_VIDEO[S.anim.fmt] : S.aspect);
        document.querySelectorAll('.tab-btn').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
        renderPanel();
        drawOverlay();
    }
    function renderPanelIf(...tabs) { if (tabs.includes(S.tab)) renderPanel(); }
    function renderPanel() {
        const r = S.recipe;
        if (S.tab === 'start') panel.innerHTML = startPanel();
        else if (S.tab === 'frames') panel.innerHTML = framesPanel(r);
        else if (S.tab === 'whole') panel.innerHTML = wholePanel(r);
        else if (S.tab === 'video') panel.innerHTML = videoPanel();
        else panel.innerHTML = colorPanel(r);
        if (S.tab === 'start') { drawTemplateThumbs(); if (S.user && !S.gallery && !S.galleryLoading) loadGallery(); }
        if (S.tab === 'frames' && S.addingBlock) drawBlockThumbs();
    }
    const slider = (key, label, val, min, max, step, shown, extra) => `
        <label class="block">
            <div class="label-row"><span>${label}</span><output>${shown}</output></div>
            <input type="range" data-k="${key}" min="${min}" max="${max}" step="${step}" value="${val}" ${extra || ''}>
        </label>`;
    const gradCss = (stops, offset) => {
        const s = stops.slice().sort((a, b) => a[0] - b[0]);
        return `linear-gradient(90deg, ${s.map(([p, c]) => `${c} ${(p * 100).toFixed(1)}%`).join(', ')})`;
    };

    function startPanel() {
        return `
            <p class="text-xs text-slate-400 leading-relaxed">${t('startLead')}</p>
            <button data-act="random" class="w-full border border-neon-cyan/60 text-neon-cyan bg-neon-cyan/5 hover:bg-neon-cyan/15 py-3 uppercase tracking-widest text-xs flex items-center justify-center gap-2"><i class="ph ph-shuffle text-lg"></i>${t('surpriseBig')}</button>
            ${S.user ? galleryHtml() : ''}
            <div class="text-[11px] uppercase tracking-widest text-slate-500 pt-1">${t('templates')}</div>
            <div class="grid grid-cols-2 gap-3">
                ${P.TEMPLATES.map((tp) => `
                <button data-act="template" data-id="${tp.id}" class="group text-left border border-slate-800 hover:border-neon-cyan/60 bg-[#020617] transition-colors">
                    <canvas data-thumb="${tp.id}" width="160" height="120" class="w-full aspect-[4/3] block"></canvas>
                    <span class="block px-2 py-1.5 text-[11px] uppercase tracking-wider text-slate-400 group-hover:text-neon-cyan">${esc(tp.name[lang])}</span>
                </button>`).join('')}
            </div>
            <button data-act="empty" class="w-full icon-btn justify-center"><i class="ph ph-square-half"></i>${t('emptyStart')}</button>`;
    }
    const thumbCache = {};
    function drawTemplateThumbs() {
        const list = [...panel.querySelectorAll('canvas[data-thumb]')];
        let i = 0;
        const next = () => {
            if (i >= list.length || S.tab !== 'start') return;
            const cv = list[i++];
            const id = cv.dataset.thumb;
            if (!thumbCache[id]) {
                const tp = P.TEMPLATES.find((x) => x.id === id);
                const r = sanitize(tp.recipe());
                r.view = C.fitView(r, 4 / 3);
                const hist = C.createHist(160, 120);
                C.iterate(C.newState(3), C.compile(r), C.camera(r.view, 160, 120), hist, 160 * 120 * 14);
                thumbCache[id] = new ImageData(C.tonemap(hist, C.paletteLut(r.look.palette), r.look), 160, 120);
            }
            cv.getContext('2d').putImageData(thumbCache[id], 0, 0);
            setTimeout(next, 0);
        };
        setTimeout(next, 0);
    }

    function framesPanel(r) {
        const cards = r.frames.map((f, i) => {
            const sel = i === S.sel;
            const col = frameRgb(f);
            const chips = Object.entries(f.vars).map(([id]) => VAR_NAMES[lang][id]).join(' · ');
            if (!sel) {
                return `<button data-act="select" data-i="${i}" class="w-full flex items-center gap-3 border border-slate-800 hover:border-slate-600 px-3 py-2.5 text-left">
                    <span class="w-3 h-3 rounded-full shrink-0" style="background:${col}"></span>
                    <span class="text-xs uppercase tracking-wider text-slate-300">${t('frame')} ${i + 1}</span>
                    <span class="text-[11px] text-slate-500 truncate">${esc(chips)}</span>
                    <i class="ph ph-caret-down ml-auto text-slate-500"></i></button>`;
            }
            const m = frameMetrics(f);
            const vars = Object.entries(f.vars);
            return `<div class="border border-neon-cyan/40 bg-neon-cyan/[0.03] p-3 space-y-3 fade-in" data-frame-card>
                <div class="flex items-center gap-2">
                    <span class="w-3 h-3 rounded-full" style="background:${col}"></span>
                    <span class="text-xs uppercase tracking-wider text-white">${t('frame')} ${i + 1}</span>
                    <div class="ml-auto flex gap-1">
                        <button data-act="flip" class="icon-btn !p-1.5" title="${t('mirror')}"><i class="ph ph-flip-horizontal"></i></button>
                        <button data-act="dup" class="icon-btn !p-1.5" title="${t('duplicate')}" ${r.frames.length >= MAX_FRAMES ? 'disabled' : ''}><i class="ph ph-copy"></i></button>
                        <button data-act="del" class="icon-btn !p-1.5" title="${t('remove')}" ${r.frames.length <= 1 ? 'disabled' : ''}><i class="ph ph-trash"></i></button>
                    </div>
                </div>
                ${slider('f.size', t('size'), m.size.toFixed(3), 0.02, 1.2, 0.005, m.size.toFixed(2))}
                ${slider('f.rot', t('rotation'), Math.round(m.rot), -180, 180, 1, Math.round(m.rot) + '°')}
                ${slider('f.stretch', t('stretch'), Math.log(m.stretch).toFixed(3), -1.5, 1.5, 0.01, m.stretch.toFixed(2))}
                ${slider('f.weight', t('weight'), f.weight, 0.05, 4, 0.05, f.weight.toFixed(2))}
                <label class="block">
                    <div class="label-row"><span>${t('frameColor')}</span><span class="w-3 h-3 rounded-full" style="background:${col}"></span></div>
                    <input type="range" data-k="f.color" min="0" max="1" step="0.01" value="${f.color}" style="background:${gradCss(r.look.palette)}">
                </label>
                <div class="pt-2 border-t border-slate-800">
                    <div class="text-[11px] uppercase tracking-widest text-slate-500 mb-2">${t('blocks')}</div>
                    <div class="space-y-2.5">
                        ${vars.map(([id, w]) => `
                        <div class="flex items-center gap-2">
                            <i class="ph ${C.VARIATIONS[C.VAR_INDEX[id]].icon} text-neon-cyan"></i>
                            <span class="text-xs w-20 shrink-0">${VAR_NAMES[lang][id]}</span>
                            <input type="range" data-k="v.${id}" min="0" max="1.5" step="0.01" value="${w}" aria-label="${t('strength')} ${VAR_NAMES[lang][id]}">
                            <output class="text-[11px] font-mono w-8 text-right">${(+w).toFixed(2)}</output>
                            <button data-act="rmvar" data-id="${id}" class="text-slate-500 hover:text-neon-rose" title="${t('remove')}" ${vars.length <= 1 ? 'disabled style="opacity:.3"' : ''}><i class="ph ph-x"></i></button>
                        </div>`).join('')}
                    </div>
                    <button data-act="addvar" class="mt-3 chip-add w-full py-2 text-[11px] uppercase tracking-widest text-slate-400 hover:text-neon-cyan hover:border-neon-cyan/60 flex items-center justify-center gap-1.5"><i class="ph ph-plus"></i>${t('addBlock')}</button>
                    ${S.addingBlock ? `
                    <div class="mt-2 grid grid-cols-4 gap-1.5 fade-in" aria-label="${t('chooseBlock')}">
                        ${C.VARIATIONS.filter((v) => !(v.id in f.vars)).map((v) => `
                        <button data-act="pickvar" data-id="${v.id}" class="border border-slate-800 hover:border-neon-cyan/70 bg-[#020617] p-1 text-center">
                            <canvas data-var="${v.id}" width="64" height="64" class="w-full aspect-square block"></canvas>
                            <span class="block text-[10px] text-slate-400 mt-0.5 truncate">${VAR_NAMES[lang][v.id]}</span>
                        </button>`).join('')}
                    </div>` : ''}
                </div>
                <p class="text-[11px] text-slate-500 leading-relaxed">${t('handlesHelp')}</p>
            </div>`;
        }).join('');
        return `<p class="text-xs text-slate-400 leading-relaxed">${t('framesLead')}</p>
            <div class="space-y-2">${cards}</div>
            <button data-act="addframe" class="w-full icon-btn justify-center" ${r.frames.length >= MAX_FRAMES ? 'disabled' : ''}><i class="ph ph-plus-square"></i>${t('addFrame')}</button>`;
    }
    function drawBlockThumbs() {
        panel.querySelectorAll('canvas[data-var]').forEach((cv) => {
            const k = C.VAR_INDEX[cv.dataset.var];
            const g = cv.getContext('2d');
            g.fillStyle = '#020617'; g.fillRect(0, 0, 64, 64);
            const out = [0, 0];
            const N = 46;
            for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) {
                const x = -1.5 + 3 * i / N, y = -1.5 + 3 * j / N;
                for (const rnd of k === 4 ? [0.2, 0.8] : [0.2]) {
                    C.applyVariation(k, x, y, rnd, out);
                    const px = 32 + out[0] * 13, py = 32 - out[1] * 13;
                    if (px < 0 || py < 0 || px > 64 || py > 64) continue;
                    g.fillStyle = `hsl(${185 + 120 * i / N}, 85%, ${55 + 15 * j / N}%)`;
                    g.fillRect(px, py, 1, 1);
                }
            }
        });
    }
    function syncFrameSliders() {
        if (S.tab !== 'frames') return;
        const f = S.recipe.frames[S.sel]; if (!f) return;
        const m = frameMetrics(f);
        const set = (k, v, shown) => { const el = panel.querySelector(`[data-k="${k}"]`); if (el) { el.value = v; const o = el.parentElement.querySelector('output'); if (o) o.textContent = shown; } };
        set('f.size', m.size, m.size.toFixed(2));
        set('f.rot', Math.round(m.rot), Math.round(m.rot) + '°');
        set('f.stretch', Math.log(m.stretch), m.stretch.toFixed(2));
    }

    function wholePanel(r) {
        const n = r.symmetry.rotate;
        return `
            <label class="block">
                <div class="label-row"><span>${t('name')}</span></div>
                <input data-k="name" type="text" maxlength="60" value="${esc(r.name || '')}" placeholder="${t('namePh')}" class="w-full bg-[#020617] border border-slate-800 focus:border-neon-cyan outline-none px-3 py-2 text-sm text-white">
            </label>
            ${slider('sym.rotate', t('symmetry'), n, 1, 12, 1, n === 1 ? t('symNone') : t('symFold', { n }))}
            <label class="flex items-center justify-between gap-3 text-xs text-slate-300 cursor-pointer">
                <span>${t('mirrorSym')}</span>
                <input data-k="sym.mirror" type="checkbox" ${r.symmetry.mirror ? 'checked' : ''} class="w-4 h-4 accent-cyan-500">
            </label>
            <div>
                ${slider('colorSpeed', t('colorSpeed'), r.colorSpeed, 0.05, 1, 0.01, r.colorSpeed.toFixed(2))}
                <p class="text-[11px] text-slate-500 mt-1">${t('colorSpeedHelp')}</p>
            </div>
            <div class="pt-3 border-t border-slate-800 space-y-3">
                <div class="text-[11px] uppercase tracking-widest text-slate-500">${t('view')}</div>
                ${slider('zoom', t('zoom'), Math.log(r.view.zoom).toFixed(3), Math.log(0.05), Math.log(2000), 0.01, r.view.zoom < 10 ? r.view.zoom.toFixed(2) + '×' : Math.round(r.view.zoom) + '×')}
                ${slider('rot', t('viewRot'), wrapDeg(r.view.rot || 0).toFixed(1), -180, 180, 1, Math.round(wrapDeg(r.view.rot || 0)) + '°')}
                <p class="text-[11px] text-slate-500 -mt-1">${t('rotationHelp')}</p>
                <button data-act="fit" class="icon-btn w-full justify-center"><i class="ph ph-corners-out"></i>${t('fitBtn')}</button>
            </div>`;
    }

    function colorPanel(r) {
        const L = r.look;
        const stops = L.palette;
        const sel = S.stopSel < 0 ? -1 : Math.min(S.stopSel, stops.length - 1);
        return `
            <div>
                <div class="flex items-baseline justify-between mb-2"><span class="text-[11px] uppercase tracking-widest text-slate-500">${t('myPalettes')}</span>
                    <span class="text-[10px] font-mono text-slate-500">${S.myPalettes.length} / ${MAX_MY_PALETTES}</span></div>
                ${S.myPalettes.length ? `<div class="grid grid-cols-3 gap-2">${S.myPalettes.map((p) => `
                    <div class="relative group">
                        <button data-act="mypal" data-id="${esc(p.id)}" class="w-full text-left border border-slate-800 hover:border-neon-cyan/60 p-1.5">
                            <span class="block h-4" style="background:${gradCss(p.stops)}"></span>
                            <span class="block text-[10px] text-slate-300 mt-1 truncate pr-3">${esc(p.name)}</span></button>
                        <button data-act="delpal" data-id="${esc(p.id)}" class="absolute bottom-1 right-1 text-slate-500 hover:text-neon-rose text-xs" title="${t('remove')}"><i class="ph ph-x"></i></button>
                    </div>`).join('')}</div>`
                    : `<p class="text-[11px] text-slate-500 leading-relaxed">${t('myPalettesEmpty')}</p>`}
                <div class="flex gap-2 mt-2">
                    <input id="pal-name" type="text" maxlength="40" placeholder="${t('palettePh')}" class="flex-1 min-w-0 bg-[#020617] border border-slate-800 focus:border-neon-cyan outline-none px-2 py-1.5 text-xs text-white">
                    <button data-act="savepal" class="icon-btn shrink-0" ${S.myPalettes.length >= MAX_MY_PALETTES ? 'disabled' : ''}><i class="ph ph-floppy-disk"></i>${t('savePalette')}</button>
                </div>
                <p class="text-[10px] text-slate-500 mt-1.5">${S.user ? t('palettesAccount') : t('palettesLocal')}</p>
            </div>
            ${S.isAdmin ? `<div class="pt-3 border-t border-slate-800" id="admin-palettes">
                <div class="flex items-baseline justify-between mb-2"><span class="text-[11px] uppercase tracking-widest text-neon-cyan/80">${t('adminPalettes')}</span>
                    <span class="text-[10px] font-mono text-slate-500">${S.adminPalettes.length} / ${MAX_ADMIN_PALETTES}</span></div>
                ${S.adminPalettes.length ? `<div class="grid grid-cols-3 gap-2">${S.adminPalettes.map((p) => `
                    <div class="relative group">
                        <button data-act="palette" data-id="${esc(p.id)}" class="w-full text-left border border-slate-800 hover:border-neon-cyan/60 p-1.5">
                            <span class="block h-4" style="background:${gradCss(p.stops)}"></span>
                            <span class="block text-[10px] text-slate-400 mt-1 truncate pr-3">${esc(p.name[lang] || p.name.de)} · ${p.stops.length}</span></button>
                        <button data-act="admindel" data-id="${esc(p.id)}" class="absolute bottom-1 right-1 text-slate-500 hover:text-neon-rose text-xs" title="${t('remove')}"><i class="ph ph-x"></i></button>
                    </div>`).join('')}</div>`
                    : `<p class="text-[11px] text-slate-500 leading-relaxed">${t('adminPalEmpty')}</p>`}
                <div class="flex gap-2 mt-2">
                    <input id="admin-pal-name" type="text" maxlength="40" placeholder="${t('adminPalPh')}" class="flex-1 min-w-0 bg-[#020617] border border-slate-800 focus:border-neon-cyan outline-none px-2 py-1.5 text-xs text-white">
                    <button data-act="adminsave" class="icon-btn shrink-0" ${S.adminPalettes.length >= MAX_ADMIN_PALETTES ? 'disabled' : ''}><i class="ph ph-floppy-disk"></i>${t('adminSave')}</button>
                </div>
                <div class="flex gap-2 mt-2">
                    <label class="icon-btn cursor-pointer"><i class="ph ph-upload-simple"></i>${t('adminImport')}<input id="admin-pal-file" type="file" accept="application/json,.json" class="hidden"></label>
                    <button data-act="adminexport" class="icon-btn" ${S.adminPalettes.length ? '' : 'disabled'}><i class="ph ph-download-simple"></i>${t('adminExport')}</button>
                </div>
            </div>` : ''}
            <div class="pt-3 border-t border-slate-800">
                <div class="text-[11px] uppercase tracking-widest text-slate-500 mb-2">${t('presetPalettes')}</div>
                <div class="grid grid-cols-3 gap-2">
                    ${P.PALETTES.map((p) => `<button data-act="palette" data-id="${p.id}" class="text-left border border-slate-800 hover:border-neon-cyan/60 p-1.5">
                        <span class="block h-4" style="background:${gradCss(p.stops)}"></span>
                        <span class="block text-[10px] text-slate-400 mt-1 truncate">${esc(p.name[lang])}</span></button>`).join('')}
                </div>
            </div>
            <div class="pt-3 border-t border-slate-800">
                <div class="label-row"><span>${t('gradient')}</span><span class="text-[10px] text-slate-500">${t('gradientHelp')}</span></div>
                <div id="grad-bar" class="relative h-8 border border-slate-700 mt-1 mb-3" style="background:${gradCss(stops)}">
                    ${stops.map(([p, c], i) => `<span class="stop-marker ${i === sel ? 'sel' : ''}" data-stop="${i}" style="left:${p * 100}%;background:${c}" role="slider" aria-valuenow="${p.toFixed(2)}" tabindex="0"></span>`).join('')}
                </div>
                <div class="flex items-center gap-2">
                    <span id="stop-label" class="text-xs ${sel < 0 ? 'text-slate-600' : 'text-slate-400'}">${t('stopColor')}</span>
                    <input type="color" data-k="stopcolor" value="${sel < 0 ? '#000000' : stops[sel][1]}" ${sel < 0 ? 'disabled' : ''} class="disabled:opacity-30">
                    <button data-act="addstop" class="icon-btn ml-auto" ${stops.length >= (S.isAdmin ? MAX_STOPS : 16) ? 'disabled' : ''}><i class="ph ph-plus"></i>${t('addStop')}</button>
                    <button data-act="rmstop" class="icon-btn !px-2" title="${t('removeStop')}" ${stops.length <= 2 || sel < 0 ? 'disabled' : ''}><i class="ph ph-trash"></i></button>
                </div>
                <p id="stop-hint" class="text-[10px] text-slate-500 mt-1.5 ${sel < 0 ? '' : 'hidden'}">${t('stopNone')}</p>
            </div>
            <div class="pt-3 border-t border-slate-800 space-y-4">
                ${slider('look.offset', t('shift'), L.offset, 0, 1, 0.01, L.offset.toFixed(2))}
                ${slider('look.brightness', t('brightness'), L.brightness, 0.2, 4, 0.05, L.brightness.toFixed(2))}
                ${slider('look.contrast', t('contrast'), L.contrast, 1, 6, 0.05, L.contrast.toFixed(2))}
                <div class="flex items-center gap-2">
                    <span class="text-xs text-slate-400 mr-auto">${t('background')}</span>
                    ${['#020617', '#000000', '#0f172a', '#1e1b4b', '#ffffff'].map((c) => `<button data-act="bg" data-c="${c}" class="w-6 h-6 border ${!L.transparent && L.bg === c ? 'border-neon-cyan' : 'border-slate-700'}" style="background:${c}" aria-label="${c}"></button>`).join('')}
                    <input type="color" data-k="look.bg" value="${L.bg}">
                </div>
                <button data-act="bgnone" aria-pressed="${!!L.transparent}" class="w-full flex items-center gap-2 border ${L.transparent ? 'border-neon-cyan text-white bg-neon-cyan/10' : 'border-slate-800 text-slate-400 hover:border-slate-600'} px-2 py-1.5 text-xs">
                    <span class="w-6 h-6 border border-slate-600 checker shrink-0"></span>${t('noBg')}<i class="ph ${L.transparent ? 'ph-check-square' : 'ph-square'} ml-auto"></i></button>
            </div>`;
    }

    // Eingaben in der Leiste
    panel.addEventListener('input', (e) => {
        const el = e.target, k = el.dataset.k;
        if (!k || k.startsWith('a.')) return;
        const r = S.recipe, f = r.frames[S.sel];
        const v = el.type === 'checkbox' ? el.checked : el.type === 'range' ? +el.value : el.value;
        const out = el.parentElement.querySelector('output');
        let lookOnly = false;
        if (k === 'f.size') { setSize(f, v); if (out) out.textContent = v.toFixed(2); }
        else if (k === 'f.rot') { setRot(f, v); if (out) out.textContent = Math.round(v) + '°'; }
        else if (k === 'f.stretch') { setStretch(f, Math.exp(v)); if (out) out.textContent = Math.exp(v).toFixed(2); }
        else if (k === 'f.weight') { f.weight = v; if (out) out.textContent = v.toFixed(2); }
        else if (k === 'f.color') { f.color = v; const dot = el.parentElement.querySelector('.rounded-full'); if (dot) dot.style.background = frameRgb(f); }
        else if (k.startsWith('v.')) { f.vars[k.slice(2)] = v; if (out) out.textContent = v.toFixed(2); }
        else if (k === 'name') { r.name = v.slice(0, 60); return; }
        else if (k === 'sym.rotate') { r.symmetry.rotate = v; if (out) out.textContent = v === 1 ? t('symNone') : t('symFold', { n: v }); }
        else if (k === 'sym.mirror') { r.symmetry.mirror = v; }
        else if (k === 'colorSpeed') { r.colorSpeed = v; if (out) out.textContent = v.toFixed(2); }
        else if (k === 'rot') { r.view.rot = v; if (out) out.textContent = Math.round(v) + '°'; }
        else if (k === 'zoom') { r.view.zoom = Math.exp(v); if (out) out.textContent = r.view.zoom < 10 ? r.view.zoom.toFixed(2) + '×' : Math.round(r.view.zoom) + '×'; }
        else if (k.startsWith('look.')) {
            const key = k.slice(5);
            r.look[key] = el.type === 'range' ? v : v;
            if (out) out.textContent = (+v).toFixed(2);
            lookOnly = true;
        } else if (k === 'stopcolor') {
            if (S.stopSel < 0) return;
            const i = Math.min(S.stopSel, r.look.palette.length - 1);
            r.look.palette[i][1] = v;
            const m = panel.querySelector(`[data-stop="${i}"]`); if (m) m.style.background = v;
            $('grad-bar').style.background = gradCss(r.look.palette);
            lookOnly = true;
        }
        if (lookOnly) { sendLook(); drawOverlay(); }
        else requestRender(true);
    });
    panel.addEventListener('change', (e) => {
        const k = e.target.dataset.k;
        if (!k || k.startsWith('a.')) return;
        if (k === 'look.bg') delete S.recipe.look.transparent; // eigene Farbe gewählt: wieder mit Hintergrund
        commit();
        if (!k.startsWith('look.') && k !== 'stopcolor' && k !== 'name') requestRender(false);
        if (k === 'look.bg') { sendLook(); renderPanel(); }
    });
    panel.addEventListener('change', (e) => {
        if (e.target.id === 'admin-pal-file' && e.target.files[0]) importAdminPalettes(e.target.files[0]);
    });
    panel.addEventListener('click', (e) => {
        const b = e.target.closest('[data-act]');
        if (!b || b.disabled) return;
        const r = S.recipe, act = b.dataset.act, f = r.frames[S.sel];
        switch (act) {
            case 'select': S.sel = +b.dataset.i; S.addingBlock = false; renderPanel(); drawOverlay(); return;
            case 'flip': f.b = -f.b; f.d = -f.d; break;
            case 'dup': {
                const c = JSON.parse(JSON.stringify(f));
                c.e += 0.25; c.f -= 0.25;
                r.frames.splice(S.sel + 1, 0, c); S.sel++;
                break;
            }
            case 'del': if (r.frames.length > 1) { r.frames.splice(S.sel, 1); S.sel = Math.max(0, S.sel - 1); } break;
            case 'addframe': {
                if (r.frames.length >= MAX_FRAMES) { toast(t('maxFrames', { n: MAX_FRAMES })); return; }
                const ang = Math.random() * Math.PI * 2;
                const nf = P.frame(0.45, Math.random() * 360 - 180, r.view.cx + Math.cos(ang) * 0.6, r.view.cy + Math.sin(ang) * 0.6, { color: Math.random() });
                r.frames.push(nf); S.sel = r.frames.length - 1;
                break;
            }
            case 'addvar': S.addingBlock = !S.addingBlock; renderPanel(); return;
            case 'pickvar': {
                const others = Object.keys(f.vars).length;
                f.vars[b.dataset.id] = others ? 0.5 : 1;
                S.addingBlock = false;
                break;
            }
            case 'rmvar': if (Object.keys(f.vars).length > 1) delete f.vars[b.dataset.id]; break;
            case 'fit': fitView(); break;
            case 'random': randomize(); return;
            case 'template': loadTemplate(b.dataset.id); return;
            case 'empty': {
                S.recipe = sanitize({ frames: [P.frame(0.5, 0, -0.5, 0, { color: 0 }), P.frame(0.5, 30, 0.5, 0.2, { color: 1 })], look: S.recipe.look });
                S.sel = 0; fitView(); commit(); setTab('frames'); sendLook(); requestRender(false); return;
            }
            case 'palette': {
                const p = P.PALETTES.concat(S.isAdmin ? S.adminPalettes : []).find((x) => x.id === b.dataset.id);
                if (!p) return;
                r.look.palette = p.stops.map((s) => s.slice()); S.stopSel = -1;
                commit(); sendLook(); renderPanel(); drawOverlay(); return;
            }
            case 'addstop': {
                const st = r.look.palette.slice().sort((x, y) => x[0] - y[0]);
                let gap = 0, at = 0.5;
                for (let i = 0; i < st.length - 1; i++) if (st[i + 1][0] - st[i][0] > gap) { gap = st[i + 1][0] - st[i][0]; at = (st[i][0] + st[i + 1][0]) / 2; }
                const L = C.paletteLut(r.look.palette), li = Math.round(at * 255) * 3;
                const hex = '#' + [L[li], L[li + 1], L[li + 2]].map((x) => x.toString(16).padStart(2, '0')).join('');
                r.look.palette.push([at, hex]); S.stopSel = r.look.palette.length - 1;
                commit(); sendLook(); renderPanel(); return;
            }
            case 'rmstop': if (r.look.palette.length > 2 && S.stopSel >= 0) { r.look.palette.splice(Math.min(S.stopSel, r.look.palette.length - 1), 1); S.stopSel = -1; commit(); sendLook(); renderPanel(); drawOverlay(); } return;
            case 'bg': r.look.bg = b.dataset.c; delete r.look.transparent; commit(); sendLook(); renderPanel(); return;
            case 'bgnone': if (r.look.transparent) delete r.look.transparent; else r.look.transparent = true; commit(); sendLook(); renderPanel(); return;
            case 'adminsave': saveAdminPalette(); return;
            case 'admindel': deleteAdminPalette(b.dataset.id); return;
            case 'adminexport': exportAdminPalettes(); return;
            case 'mypal': {
                const p = S.myPalettes.find((x) => x.id === b.dataset.id);
                if (!p) return;
                r.look.palette = p.stops.map((x) => x.slice()); S.stopSel = -1;
                commit(); sendLook(); renderPanel(); drawOverlay(); return;
            }
            case 'savepal': saveMyPalette(); return;
            case 'delpal': deleteMyPalette(b.dataset.id); return;
            default: return;
        }
        commit(); renderPanel(); requestRender(false);
    });

    // Farbpunkt auswählen (-1 = keiner); Farbwähler und Löschen nur mit Auswahl
    function selectStop(i) {
        S.stopSel = i;
        const pal = S.recipe.look.palette;
        panel.querySelectorAll('[data-stop]').forEach((x) => x.classList.toggle('sel', +x.dataset.stop === i));
        const ci = panel.querySelector('[data-k="stopcolor"]');
        if (ci) { ci.disabled = i < 0; if (i >= 0) ci.value = pal[i][1]; }
        const rm = panel.querySelector('[data-act="rmstop"]'); if (rm) rm.disabled = i < 0 || pal.length <= 2;
        const lb = $('stop-label'); if (lb) lb.className = 'text-xs ' + (i < 0 ? 'text-slate-600' : 'text-slate-400');
        const h = $('stop-hint'); if (h) h.classList.toggle('hidden', i >= 0);
    }
    // Farbpunkte im Verlauf ziehen
    panel.addEventListener('pointerdown', (e) => {
        const m = e.target.closest('[data-stop]');
        if (!m) return;
        e.preventDefault();
        const i = +m.dataset.stop;
        const wasSel = S.stopSel === i;
        selectStop(i);
        const bar = $('grad-bar');
        m.setPointerCapture(e.pointerId);
        let moved = false;
        const move = (ev) => {
            const rc = bar.getBoundingClientRect();
            const p = Math.min(1, Math.max(0, (ev.clientX - rc.left) / rc.width));
            moved = true;
            S.recipe.look.palette[i][0] = p;
            m.style.left = (p * 100) + '%';
            bar.style.background = gradCss(S.recipe.look.palette);
            sendLook();
        };
        const up = () => {
            m.removeEventListener('pointermove', move); m.removeEventListener('pointerup', up); m.removeEventListener('pointercancel', up);
            if (moved) { commit(); drawOverlay(); }
            else if (wasSel) selectStop(-1); // nochmal angeklickt: abwählen
        };
        m.addEventListener('pointermove', move); m.addEventListener('pointerup', up); m.addEventListener('pointercancel', up);
    });
    panel.addEventListener('keydown', (e) => {
        if (e.target.id === 'pal-name' && e.key === 'Enter') { e.preventDefault(); saveMyPalette(); return; }
        const m = e.target.closest && e.target.closest('[data-stop]');
        if (!m || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
        e.preventDefault();
        const i = +m.dataset.stop, st = S.recipe.look.palette[i];
        st[0] = Math.min(1, Math.max(0, st[0] + (e.key === 'ArrowRight' ? 0.01 : -0.01)));
        m.style.left = (st[0] * 100) + '%';
        $('grad-bar').style.background = gradCss(S.recipe.look.palette);
        sendLook(); commit();
    });

    // ─── Vorlagen & Zufall ───
    function loadTemplate(id) {
        const tp = P.TEMPLATES.find((x) => x.id === id) || P.TEMPLATES[0];
        S.recipe = sanitize(tp.recipe());
        S.recipe.name = tp.name[lang];
        S.sel = 0; S.addingBlock = false;
        fitView(); commit(); sendLook(); setTab('frames'); requestRender(false);
    }
    function randomize() {
        const r = sanitize(P.randomRecipe(Math.random, C));
        r.name = '';
        S.recipe = r; S.sel = 0; S.addingBlock = false;
        fitView(); commit(); sendLook(); renderPanel(); requestRender(false);
    }

    // ─── Kopfzeile ───
    $('btn-undo').onclick = () => restore(S.hi - 1);
    $('btn-redo').onclick = () => restore(S.hi + 1);
    $('btn-random').onclick = randomize;
    $('btn-frames').onclick = () => { S.showFrames = !S.showFrames; $('btn-frames').classList.toggle('!text-neon-cyan', S.showFrames); drawOverlay(); };
    $('btn-zoom-in').onclick = () => { zoomAt(VW / 2, VH / 2, 1.5, false); commit(); renderPanelIf('whole'); };
    $('btn-rot-left').onclick = () => { setRotation((+S.recipe.view.rot || 0) + 15, false); commit(); };
    $('btn-rot-right').onclick = () => { setRotation((+S.recipe.view.rot || 0) - 15, false); commit(); };
    $('btn-zoom-out').onclick = () => { zoomAt(VW / 2, VH / 2, 1 / 1.5, false); commit(); renderPanelIf('whole'); };
    // Zentrieren: Ansicht auf die optische Mitte des Fraktals schieben, Zoom bleibt
    function centerRecipe(r) {
        const c = C.visualCenter(r);
        if (!c) return false;
        r.view = Object.assign({}, r.view, { cx: c.cx, cy: c.cy });
        return true;
    }
    $('btn-center').onclick = () => {
        if (S.previewRecipe) stopPreview();
        if (!centerRecipe(S.recipe)) return;
        commit(); requestRender(false); renderPanelIf('whole'); toast(t('centered'));
    };
    $('btn-fit').onclick = () => { fitView(); commit(); requestRender(false); renderPanelIf('whole'); };
    $('btn-share').onclick = async () => {
        const url = shareUrl();
        try { history.replaceState(null, '', url); } catch (_) { /* ignore */ }
        try { await navigator.clipboard.writeText(url); toast(t('linkCopied')); }
        catch (_) { window.prompt(t('share'), url); }
    };
    $('btn-lang').onclick = () => { lang = lang === 'de' ? 'en' : 'de'; try { localStorage.setItem('fraktaloskop_lang', lang); } catch (_) { /* ignore */ } applyLang(); };
    document.querySelectorAll('.tab-btn').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    document.addEventListener('keydown', (e) => {
        const tag = (e.target.tagName || '').toLowerCase();
        if (tag === 'input' || tag === 'textarea') return;
        const mod = e.ctrlKey || e.metaKey;
        if (mod && e.key.toLowerCase() === 'z') { e.preventDefault(); restore(e.shiftKey ? S.hi + 1 : S.hi - 1); }
        else if (mod && e.key.toLowerCase() === 'y') { e.preventDefault(); restore(S.hi + 1); }
        else if (e.key === 'Escape') { if (S.clean) setClean(false); closeExport(); closeSave(); }
    });

    // ─── Vorschau (sauberes Bild ohne Rahmen und Knöpfe) ───
    let cleanTimer = null;
    function showCleanExit() {
        const b = $('clean-exit');
        b.classList.remove('opacity-0');
        clearTimeout(cleanTimer);
        cleanTimer = setTimeout(() => b.classList.add('opacity-0'), 1800);
    }
    function setClean(on) {
        S.clean = !!on;
        stage.classList.toggle('clean', S.clean);
        $('clean-exit').classList.toggle('hidden', !S.clean);
        if (S.clean) showCleanExit(); else clearTimeout(cleanTimer);
        resize(); // Bühne hat jetzt eine andere Größe
    }
    $('btn-clean').onclick = () => setClean(true);
    $('btn-clean-m').onclick = () => setClean(true);
    $('clean-exit').onclick = () => setClean(false);
    stage.addEventListener('pointermove', () => { if (S.clean) showCleanExit(); });
    stage.addEventListener('pointerdown', () => { if (S.clean) showCleanExit(); });

    let toastTimer = null;
    function toast(msg) {
        const el = $('toast');
        el.textContent = msg; el.classList.remove('hidden');
        clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.add('hidden'), 2200);
    }

    function applyLang() {
        document.documentElement.lang = lang;
        document.title = t('docTitle');
        renderAspectBar();
        $('lang-label').textContent = lang === 'de' ? 'EN' : 'DE';
        document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
        document.querySelectorAll('[data-i18n-title]').forEach((el) => { el.title = t(el.dataset.i18nTitle); el.setAttribute('aria-label', t(el.dataset.i18nTitle)); });
        renderAuth();
        renderPanel();
        if (!$('export-modal').classList.contains('hidden')) renderExport();
    }

    // ─── Anmeldung ───
    function renderAuth() {
        const el = $('auth-area');
        // Export-Knopf nur für angemeldete Nutzer sichtbar
        $('btn-export').classList.toggle('hidden', !S.user);
        $('tab-video').classList.toggle('hidden', !S.user);
        $('btn-save').classList.toggle('hidden', !S.user);
        if (!S.user) { invalidateGallery(); S.galleryId = null; closeSave(); }
        if (!S.user) { closeExport(); if (S.tab === 'video') setTab('frames'); }
        if (S.user) el.innerHTML = `<span class="hidden md:inline text-neon-cyan font-mono glow-text truncate max-w-[10rem]">${esc(S.user.displayName || t('operator'))}</span>`;
        else el.innerHTML = `<a href="../blog.html#auth-terminal" class="text-slate-400 hover:text-neon-cyan uppercase tracking-widest flex items-center gap-1" title="${t('login')}"><i class="ph ph-key text-base"></i><span class="hidden md:inline">${t('login')}</span></a>`;
        el.className = (S.user ? 'hidden md:flex' : 'flex') + ' items-center pl-2 ml-1 border-l border-slate-800 text-xs';
    }
    try {
        firebase.auth().onAuthStateChanged((u) => {
            const changed = (S.user && S.user.uid) !== (u && u.uid);
            S.user = u || null;
            if (changed) { invalidateGallery(); S.galleryId = null; S.isAdmin = false; S.adminPalettes = []; }
            if (u && changed) checkAdmin(u);
            renderAuth();
            if (!$('export-modal').classList.contains('hidden') && !S.exporting) renderExport();
            if (changed) { renderPanelIf('start'); loadMyPalettes(); }
        });
    } catch (_) { /* Firebase nicht erreichbar: Export bleibt gesperrt */ }

    // ─── Export ───
    const QUALITY = { draft: 20, good: 60, best: 150 }; // Sprünge pro Pixel
    $('btn-export').onclick = openExport;
    $('export-close').onclick = closeExport;
    $('export-modal').addEventListener('click', (e) => { if (e.target.id === 'export-modal') closeExport(); });
    function openExport() {
        if (!S.user) return;
        const m = $('export-modal');
        m.classList.remove('hidden'); m.classList.add('flex');
        setAspect(S.aspect === 'free' ? ASPECT_OF_EXPORT[S.exportFmt] : S.aspect);
        renderExport();
    }
    function closeExport() {
        if (S.exporting) return;
        const m = $('export-modal');
        m.classList.add('hidden'); m.classList.remove('flex');
        S.exportFrame = false; drawOverlay();
    }
    function afterExport() { S.exporting = null; renderExport(); requestRender(false); }
    function renderExport() {
        const body = $('export-body');
        if (!S.user) {
            S.exportFrame = false; drawOverlay();
            body.innerHTML = `<div class="text-center py-2">
                <i class="ph ph-lock-key text-4xl text-neon-cyan"></i>
                <h3 class="font-display text-white mt-3">${t('exportLockedTitle')}</h3>
                <p class="text-sm text-slate-400 mt-2 leading-relaxed">${t('exportLocked')}</p>
                <a href="../blog.html#auth-terminal" class="inline-flex items-center gap-2 mt-5 border border-neon-cyan text-neon-cyan bg-neon-cyan/10 hover:bg-neon-cyan/20 px-5 py-2.5 uppercase tracking-widest text-xs"><i class="ph ph-key"></i>${t('login')}</a>
            </div>`;
            return;
        }
        S.exportFrame = true; drawOverlay();
        const fmts = [['hd', t('fmtHd'), '1920 × 1080'], ['4k', t('fmt4k'), '3840 × 2160'], ['portrait', t('fmtPortrait'), '2160 × 3840'], ['square', t('fmtSquare'), '3000 × 3000']];
        const qs = [['draft', t('qDraft')], ['good', t('qGood')], ['best', t('qBest')]];
        const busy = !!S.exporting;
        body.innerHTML = `
            <div class="text-[11px] uppercase tracking-widest text-slate-500 mb-2">${t('format')}</div>
            <div class="grid grid-cols-2 gap-2 mb-4">
                ${fmts.map(([id, name, px]) => `<button data-fmt="${id}" class="text-left border ${S.exportFmt === id ? 'border-neon-cyan bg-neon-cyan/10 text-white' : 'border-slate-800 text-slate-400 hover:border-slate-600'} px-3 py-2">
                    <span class="block text-xs uppercase tracking-wider">${name}</span><span class="block text-[11px] font-mono text-slate-500">${px}</span></button>`).join('')}
            </div>
            <div class="text-[11px] uppercase tracking-widest text-slate-500 mb-2">${t('quality')}</div>
            <div class="flex gap-2 mb-4">
                ${qs.map(([id, name]) => `<button data-q="${id}" class="flex-1 border ${S.exportQ === id ? 'border-neon-cyan bg-neon-cyan/10 text-white' : 'border-slate-800 text-slate-400 hover:border-slate-600'} py-2 text-xs uppercase tracking-wider">${name}</button>`).join('')}
            </div>
            <label class="flex items-center gap-2 text-xs text-slate-300 mb-3 cursor-pointer"><input id="exp-transparent" type="checkbox" ${S.recipe.look.transparent ? 'checked' : ''} class="accent-cyan-500"> ${t('transparent')}<span class="text-[10px] text-slate-500">· ${t('exportBgNote')}</span></label>
            <p class="text-[11px] text-slate-500 mb-4">${t('frameHint')}</p>
            <div id="exp-progress" class="${busy ? '' : 'hidden'} mb-4">
                <div class="h-1.5 bg-slate-800"><div id="exp-bar" class="h-full bg-neon-cyan" style="width:0"></div></div>
                <p id="exp-status" class="text-[11px] font-mono text-slate-400 mt-1.5"></p>
            </div>
            <div class="flex gap-2">
                ${busy ? `<button id="exp-cancel" class="flex-1 icon-btn justify-center">${t('cancel')}</button>`
                       : `<button id="exp-start" class="flex-1 border border-neon-cyan text-neon-cyan bg-neon-cyan/10 hover:bg-neon-cyan/20 py-2.5 uppercase tracking-widest text-xs flex items-center justify-center gap-2"><i class="ph ph-download-simple"></i>${t('start')}</button>`}
            </div>`;
        body.querySelectorAll('[data-fmt]').forEach((b) => { b.onclick = () => { S.exportFmt = b.dataset.fmt; setAspect(ASPECT_OF_EXPORT[S.exportFmt]); renderExport(); }; });
        body.querySelectorAll('[data-q]').forEach((b) => { b.onclick = () => { S.exportQ = b.dataset.q; renderExport(); }; });
        const tr = $('exp-transparent'); if (tr) tr.onchange = () => { if (tr.checked) S.recipe.look.transparent = true; else delete S.recipe.look.transparent; commit(); sendLook(); renderPanelIf('color'); };
        if ($('exp-start')) $('exp-start').onclick = startExport;
        if ($('exp-cancel')) $('exp-cancel').onclick = cancelExport;
    }
    function cancelExport() {
        if (!S.exporting) return;
        S.exporting.workers.forEach((w) => w.terminate());
        afterExport();
    }
    async function startExport() {
        if (!S.user || S.exporting) return;
        const [w, h] = exportSize();
        const total = Math.round(w * h * QUALITY[S.exportQ]);
        const n = Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 2) - 1));
        const recipe = JSON.parse(JSON.stringify(S.recipe));
        const job = { workers: [], done: new Array(n).fill(0) };
        S.exporting = job;
        worker.postMessage({ type: 'stop' }); // Vorschau pausieren, damit der Export die volle Rechenkraft hat
        renderExport();
        const status = (p) => { const b = $('exp-bar'), s = $('exp-status'); if (b) b.style.width = p + '%'; if (s) s.textContent = t('rendering', { p }); };
        status(0);
        try {
            const hists = await Promise.all(Array.from({ length: n }, (_, i) => new Promise((resolve, reject) => {
                const wk = new Worker('js/flame-worker.js');
                job.workers.push(wk);
                wk.onerror = reject;
                wk.onmessage = (e) => {
                    const m = e.data;
                    if (m.type === 'progress') { job.done[i] = m.done; status(Math.floor(100 * job.done.reduce((a, b) => a + b, 0) / total)); }
                    else if (m.type === 'hist') { job.done[i] = Math.ceil(total / n); wk.terminate(); resolve({ count: new Float32Array(m.count), col: new Float32Array(m.col) }); }
                };
                wk.postMessage({ type: 'accumulate', id: 1, recipe, w, h, iterations: Math.ceil(total / n), seed: (Math.random() * 1e9) | 0 });
            })));
            if (S.exporting !== job) return;
            const H = { w, h, count: hists[0].count, col: hists[0].col };
            for (let k = 1; k < hists.length; k++) {
                const c = hists[k].count, cl = hists[k].col;
                for (let i = 0; i < c.length; i++) { H.count[i] += c[i]; H.col[i] += cl[i]; }
            }
            const look = recipe.look;
            const px = C.tonemap(H, C.paletteLut(look.palette), look);
            const cv = document.createElement('canvas');
            cv.width = w; cv.height = h;
            cv.getContext('2d').putImageData(new ImageData(px, w, h), 0, 0);
            const blob = await new Promise((res) => cv.toBlob(res, 'image/png'));
            if (!blob) throw new Error('toBlob');
            const slug = (recipe.name || t('title')).toLowerCase().normalize('NFKD').replace(/[^\w]+/g, '-').replace(/^-|-$/g, '') || 'fraktal';
            const a = document.createElement('a');
            a.href = URL.createObjectURL(blob);
            a.download = `fractaloscope-${slug}-${w}x${h}.png`;
            document.body.appendChild(a); a.click(); a.remove();
            setTimeout(() => URL.revokeObjectURL(a.href), 10000);
            afterExport();
            toast(t('done'));
        } catch (err) {
            if (S.exporting === job) { job.workers.forEach((wk) => wk.terminate()); afterExport(); toast(t('exportFailed')); }
        }
    }

    // ─── Video: Momente, Zoom-Reise, Farbfluss ───
    const VIDEO_FORMATS = { hd720: [1280, 720], hd: [1920, 1080], vertical: [1080, 1920], square: [1080, 1080], '4k': [3840, 2160] };
    const VIDEO_Q = { draft: 3, good: 8, best: 20 }; // Sprünge pro Pixel und Bild
    const ANIM_DEFAULT = { moments: [], cycles: 0, duration: 8, fps: 30, pace: 'flow', bounce: 0, loop: false, fmt: 'hd', q: 'good' };
    // Animation prüfen (aus Link, Galerie oder Browser-Speicher). Momente: { recipe } oder direkt ein Rezept.
    function sanitizeAnim(a) {
        a = a && typeof a === 'object' ? a : {};
        const pick = (v, list, d) => (list.includes(v) ? v : d);
        return {
            moments: (Array.isArray(a.moments) ? a.moments : []).slice(0, 12).map((m) => {
                const rec = m && m.recipe ? m.recipe : m;
                return { recipe: sanitize(rec), thumb: m && typeof m.thumb === 'string' && m.thumb.startsWith('data:image/jpeg') ? m.thumb : '' };
            }),
            cycles: Math.round(num(a.cycles, 0, -4, 4) * 2) / 2,
            duration: Math.round(num(a.duration, 8, 2, 60)),
            fps: pick(+a.fps, [24, 30, 60], 30),
            pace: pick(a.pace, ['flow', 'ease', 'even'], 'smooth' in a ? (a.smooth === false ? 'even' : 'ease') : 'flow'),
            loop: !!a.loop,
            bounce: Math.round(num(a.bounce, 0, 0, 1.5) * 20) / 20,
            part: Math.round(num(a.part, 1, 1, 999)),
            fmt: pick(a.fmt, Object.keys(VIDEO_FORMATS), 'hd'),
            q: pick(a.q, Object.keys(VIDEO_Q), 'good'),
        };
    }
    // Ohne Vorschaubilder (die entstehen beim Öffnen neu)
    function animForStore(a) { return Object.assign({}, a, { moments: a.moments.map((m) => m.recipe) }); }
    S.anim = sanitizeAnim(ANIM_DEFAULT);
    try {
        const a = JSON.parse(localStorage.getItem('fraktaloskop_anim') || 'null');
        if (a) S.anim = sanitizeAnim(a);
    } catch (_) { /* ignore */ }
    function saveAnim() {
        try { localStorage.setItem('fraktaloskop_anim', JSON.stringify(S.anim)); } catch (_) { /* voller Speicher: egal */ }
        updateHash();
    }
    const bounceText = (b) => (b > 0 ? '+' + Math.round(b * 100) + ' %' : t('bounceOff'));
    function videoSize() { return VIDEO_FORMATS[S.anim.fmt] || VIDEO_FORMATS.hd; }
    function animSpec() { return { moments: S.anim.moments.map((m) => m.recipe), loop: S.anim.loop, pace: S.anim.pace, bounce: S.anim.bounce, duration: S.anim.duration, cycles: S.anim.cycles }; }
    // Mini-Vorschau direkt aus dem Rezept (gleich aussehend, egal wo das Rezept herkommt)
    function recipeThumb(r, w, h, spp) {
        w = w || 112; h = h || 63;
        const hist = C.createHist(w, h);
        C.iterate(C.newState(5), C.compile(r), C.camera(r.view, w, h), hist, w * h * (spp || 16));
        const c = document.createElement('canvas'); c.width = w; c.height = h;
        c.getContext('2d').putImageData(new ImageData(C.tonemap(hist, C.paletteLut(r.look.palette), Object.assign({}, r.look, { transparent: false })), w, h), 0, 0); // JPEG: immer mit Hintergrund
        return c.toDataURL('image/jpeg', 0.75);
    }
    function thumbNow() { return recipeThumb(S.recipe); }
    const clone = (o) => JSON.parse(JSON.stringify(o));

    function videoPanel() {
        const A = S.anim, [vw, vh] = videoSize();
        A.moments.forEach((m) => { if (!m.thumb) m.thumb = recipeThumb(m.recipe); });
        const n = Math.round(A.duration * A.fps);
        const fmts = [['hd720', t('fmt720'), '1280 × 720'], ['hd', t('fmtHd'), '1920 × 1080'], ['vertical', t('fmtVertical'), '1080 × 1920'], ['square', t('fmtSquare'), '1080 × 1080'], ['4k', t('fmt4k'), '3840 × 2160']];
        const qs = [['draft', t('qDraft')], ['good', t('qGood')], ['best', t('qBest')]];
        const pill = (on) => on ? 'border-neon-cyan bg-neon-cyan/10 text-white' : 'border-slate-800 text-slate-400 hover:border-slate-600';
        return `
            <p class="text-xs text-slate-400 leading-relaxed">${t('videoLead')}</p>
            <div>
                <div class="text-[11px] uppercase tracking-widest text-slate-500 mb-2">${t('moments')}</div>
                ${A.moments.length ? `<div class="space-y-2">${A.moments.map((m, i) => `
                    <div class="flex items-center gap-2 border border-slate-800 p-1.5">
                        ${m.thumb ? `<img src="${m.thumb}" alt="" class="w-16 h-9 object-cover bg-black">` : '<span class="w-16 h-9 bg-slate-900"></span>'}
                        <span class="text-xs uppercase tracking-wider text-slate-300">${t('moment')} ${i + 1}</span>
                        <div class="ml-auto flex gap-1">
                            <button data-vact="show" data-i="${i}" class="icon-btn !p-1.5" title="${t('showMoment')}"><i class="ph ph-pencil-simple"></i></button>
                            <button data-vact="update" data-i="${i}" class="icon-btn !p-1.5" title="${t('updateMoment')}"><i class="ph ph-arrows-clockwise"></i></button>
                            <button data-vact="up" data-i="${i}" class="icon-btn !p-1.5" title="${t('moveUp')}" ${i === 0 ? 'disabled' : ''}><i class="ph ph-arrow-up"></i></button>
                            <button data-vact="del" data-i="${i}" class="icon-btn !p-1.5" title="${t('remove')}"><i class="ph ph-trash"></i></button>
                        </div>
                    </div>`).join('')}</div>` : `<p class="text-[11px] text-slate-500 leading-relaxed">${t('noMoments')}</p>`}
                <div class="grid grid-cols-2 gap-2 mt-3">
                    <button data-vact="add" class="icon-btn justify-center" ${A.moments.length >= 12 ? 'disabled' : ''}><i class="ph ph-plus"></i>${t('addMoment')}</button>
                    <button data-vact="zoomtrip" class="icon-btn justify-center"><i class="ph ph-magnifying-glass-plus"></i>${t('zoomTrip')}</button>
                </div>
                <button data-vact="centerall" class="w-full icon-btn justify-center mt-2" ${!A.moments.length ? 'disabled' : ''}><i class="ph ph-crosshair-simple"></i>${t('centerAll')}</button>
                <p class="text-[11px] text-slate-500 mt-2 leading-relaxed">${t('morphHelp')}<br>${t('zoomTripHelp')}</p>
            </div>
            <div class="pt-3 border-t border-slate-800 space-y-4">
                ${slider('a.cycles', t('colorFlow'), A.cycles, -4, 4, 0.5, A.cycles ? t('flowTurns', { n: A.cycles }) : t('flowOff'))}
                <label class="flex items-center justify-between gap-3 text-xs text-slate-300 cursor-pointer"><span>${t('loop')}</span><input data-k="a.loop" type="checkbox" ${A.loop ? 'checked' : ''} class="w-4 h-4 accent-cyan-500"></label>
                <div>
                    <div class="label-row"><span>${t('pace')}</span></div>
                    <div class="flex gap-2">${[['flow', t('paceFlow')], ['ease', t('paceEase')], ['even', t('paceEven')]].map(([id, name]) => `<button data-vpace="${id}" class="flex-1 border ${pill(A.pace === id)} py-1.5 text-xs">${name}</button>`).join('')}</div>
                    <p class="text-[11px] text-slate-500 mt-1.5 leading-relaxed">${t('paceHelp')[A.pace]}</p>
                </div>
                ${slider('a.bounce', t('bounce'), A.bounce, 0, 1.5, 0.05, bounceText(A.bounce))}
                ${slider('a.duration', t('duration'), A.duration, 2, 60, 1, A.duration + ' s')}
                <div>
                    <div class="label-row"><span>${t('fps')}</span><output>${t('frames', { n })}</output></div>
                    <div class="flex gap-2">${[24, 30, 60].map((f) => `<button data-vfps="${f}" class="flex-1 border ${pill(A.fps === f)} py-1.5 text-xs">${f}</button>`).join('')}</div>
                </div>
                <button data-vact="preview" class="w-full icon-btn justify-center ${S.previewRecipe ? '!text-neon-cyan !border-neon-cyan' : ''}"><i class="ph ${S.previewRecipe ? 'ph-stop' : 'ph-play'}"></i>${S.previewRecipe ? t('stopPreview') : t('preview')}</button>
            </div>
            <div class="pt-3 border-t border-slate-800">
                <div class="text-[11px] uppercase tracking-widest text-slate-500 mb-2">${t('format')}</div>
                <div class="grid grid-cols-2 gap-2 mb-3">
                    ${fmts.map(([id, name, px]) => `<button data-vfmt="${id}" class="text-left border ${pill(A.fmt === id)} px-3 py-1.5"><span class="block text-xs uppercase tracking-wider">${name}</span><span class="block text-[10px] font-mono text-slate-500">${px}</span></button>`).join('')}
                </div>
                <div class="text-[11px] uppercase tracking-widest text-slate-500 mb-2">${t('quality')}</div>
                <div class="flex gap-2 mb-3">${qs.map(([id, name]) => `<button data-vq="${id}" class="flex-1 border ${pill(A.q === id)} py-1.5 text-xs uppercase tracking-wider">${name}</button>`).join('')}</div>
                <p class="text-[11px] text-slate-500 mb-3">${t('videoHint')} ${t('frameHint')}</p>
                ${[S.recipe].concat(A.moments.map((m) => m.recipe)).some((r) => r.look.transparent) ? `<p id="video-bg-note" class="text-[11px] text-amber-300/90 mb-3 flex gap-1.5"><i class="ph ph-info mt-0.5"></i><span>${t('videoBgNote', { c: S.recipe.look.bg })}</span></p>` : ''}
                <button data-vact="render" class="w-full border border-neon-cyan text-neon-cyan bg-neon-cyan/10 hover:bg-neon-cyan/20 py-2.5 uppercase tracking-widest text-xs flex items-center justify-center gap-2"><i class="ph ${queueBusy() ? 'ph-list-plus' : 'ph-film-strip'}"></i>${queueBusy() ? t('queueAdd') : t('renderVideo')} · ${vw} × ${vh}</button>
                <button data-vact="continue" class="w-full icon-btn justify-center mt-3" ${!(A.moments.length || A.cycles) ? 'disabled' : ''}><i class="ph ph-arrow-bend-down-right"></i>${t('contVideo')}</button>
                <p class="text-[11px] text-slate-500 mt-2 leading-relaxed">${t('contHelp', { n: A.part + 1 })}</p>
            </div>
            ${queuePanel()}`;
    }

    // ─── Warteschlange: viele Videos nacheinander berechnen (z. B. über Nacht) ───
    // Jeder Eintrag ist eine Momentaufnahme (Momente + Einstellungen + Grundbild); weiterarbeiten ändert ihn nicht.
    const QUEUE_KEY = 'fraktaloskop_queue', QUEUE_MAX = 50;
    const jobId = () => 'j' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    function sanitizeJob(j) {
        if (!j || typeof j !== 'object') return null;
        const base = sanitize(j.base || {});
        if (!base.frames.length) return null;
        const anim = sanitizeAnim(j.anim);
        return {
            id: typeof j.id === 'string' && /^[\w-]{1,40}$/.test(j.id) ? j.id : jobId(),
            anim: animForStore(anim), base,
            status: ['wait', 'done', 'fail', 'stopped'].includes(j.status) ? j.status : 'wait', // „läuft“ nach Neuladen: wieder wartend
            file: typeof j.file === 'string' ? j.file.slice(0, 200) : '',
            thumb: typeof j.thumb === 'string' && j.thumb.startsWith('data:image/jpeg') && j.thumb.length < 30000 ? j.thumb : '',
            // Gesammeltes Video im Browser-Speicher (nur OPFS übersteht Neuladen)
            stored: j.stored && j.stored.opfs && typeof j.stored.key === 'string' && /^[\w.-]{1,80}$/.test(j.stored.key)
                ? { opfs: true, key: j.stored.key, name: String(j.stored.name || j.stored.key).slice(0, 200), size: +j.stored.size || 0, crc: (+j.stored.crc) >>> 0 } : null,
        };
    }
    S.queue = [];
    try { S.queue = (JSON.parse(localStorage.getItem(QUEUE_KEY) || '[]') || []).slice(0, QUEUE_MAX).map(sanitizeJob).filter(Boolean); } catch (_) { S.queue = []; }
    S.queueOn = false; S.saveDir = null;
    let queueLoop = null, wakeLock = null;
    function saveQueue() {
        try { localStorage.setItem(QUEUE_KEY, JSON.stringify(S.queue.map((j) => ({ id: j.id, anim: j.anim, base: j.base, status: j.status, file: j.file, thumb: j.thumb, stored: j.stored && j.stored.opfs ? j.stored : null })))); } catch (_) { /* voller Speicher */ }
    }
    const queueBusy = () => !!queueLoop;
    const animKey = (a) => JSON.stringify((a.moments || []).map((m) => (m && m.recipe) || m), (k, v) => (typeof v === 'number' ? Math.round(v * 10000) / 10000 : v));
    const isQueued = (a) => { const k = animKey(a); return S.queue.some((j) => animKey(j.anim) === k); };
    async function enqueue() {
        if (!S.user) return;
        if (!('VideoEncoder' in window)) { toast(t('videoUnsupported')); return; }
        if (S.queue.length >= QUEUE_MAX) { toast(t('qFull', { n: QUEUE_MAX })); return; }
        await ensureSaveDir();
        const job = { id: jobId(), anim: clone(animForStore(S.anim)), base: clone(S.recipe), status: 'wait', file: '', thumb: (S.anim.moments[0] && S.anim.moments[0].thumb) || thumbNow() };
        S.queue.push(job);
        saveQueue();
        toast(t('qAdded', { n: S.queue.filter((j) => j.status === 'wait' || j.status === 'run').length }));
        S.queueOn = true;
        runQueue();
        renderPanelIf('video');
    }
    async function wake(on) {
        try {
            if (on && !wakeLock && 'wakeLock' in navigator && document.visibilityState === 'visible') {
                wakeLock = await navigator.wakeLock.request('screen'); // Bildschirm bleibt an, solange die Warteschlange läuft
                wakeLock.addEventListener('release', () => { wakeLock = null; });
            } else if (!on && wakeLock) { const w = wakeLock; wakeLock = null; await w.release(); }
        } catch (_) { /* nicht erlaubt: egal */ }
    }
    document.addEventListener('visibilitychange', () => { if (queueLoop && document.visibilityState === 'visible') wake(true); });
    window.addEventListener('beforeunload', (e) => { if (queueLoop) { e.preventDefault(); e.returnValue = t('qLeave'); return t('qLeave'); } });
    function runQueue() {
        if (queueLoop) return;
        queueLoop = (async () => {
            let made = 0;
            wake(true);
            try {
                while (S.queueOn) {
                    const job = S.queue.find((j) => j.status === 'wait');
                    if (!job) break;
                    job.status = 'run'; job.done = 0; job.total = 0; job.note = '';
                    saveQueue(); renderPanelIf('video');
                    let res = 'fail';
                    try { res = await renderJob(job); } catch (_) { res = 'fail'; }
                    if (job.status === 'run') job.status = res;
                    if (res === 'done') made++;
                    if (res === 'unsupported') { job.status = 'fail'; S.queueOn = false; toast(t('videoUnsupported')); }
                    else if (res === 'fail') toast(t('videoFailed'));
                    saveQueue(); renderPanelIf('video');
                }
            } finally {
                queueLoop = null; S.video = null;
                wake(false);
                requestRender(false);
                renderPanelIf('video');
                if (made && !S.queue.some((j) => j.status === 'wait')) {
                    toast(t('qAllDone', { n: made }));
                    if (S.collect) downloadCollected(); // ein einziger Download für alles
                }
            }
        })();
    }
    // Fertiges Video speichern: in den gewählten Ordner (Chrome/Edge) oder als Download
    async function saveVideoFile(blob, name, job, bytes) {
        if (S.collect && job) { await collectVideo(job, blob, bytes, name); return name; }
        if (S.saveDir) {
            try {
                let fname = name, k = 2;
                const dot = name.lastIndexOf('.');
                for (;;) {
                    try { await S.saveDir.getFileHandle(fname); fname = name.slice(0, dot) + '-' + k++ + name.slice(dot); } catch (_) { break; }
                }
                const fh = await S.saveDir.getFileHandle(fname, { create: true });
                const ws = await fh.createWritable();
                await ws.write(blob); await ws.close();
                return fname;
            } catch (err) { console.warn('Fractaloscope: Ordner nicht beschreibbar, nehme Download', err); }
        }
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = name;
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 60000);
        return name;
    }
    // ─── Wohin mit den fertigen Videos? ───
    // Chrome/Edge: einmal einen Ordner wählen; er wird gemerkt (IndexedDB) und nach dem Neuladen nur kurz bestätigt.
    // Andere Browser: Videos sammeln und am Ende als eine ZIP-Datei herunterladen (nur eine Speichern-Frage).
    const CAN_DIR = 'showDirectoryPicker' in window;
    S.collect = !CAN_DIR;
    let savedDir = null, dirAsked = false;
    function idb(mode, fn) {
        return new Promise((res, rej) => {
            const rq = indexedDB.open('fraktaloskop', 1);
            rq.onupgradeneeded = () => rq.result.createObjectStore('kv');
            rq.onerror = () => rej(rq.error);
            rq.onsuccess = () => {
                const tx = rq.result.transaction('kv', mode), r = fn(tx.objectStore('kv'));
                tx.oncomplete = () => res(r && r.result); tx.onerror = () => rej(tx.error);
            };
        });
    }
    if (CAN_DIR) idb('readonly', (st) => st.get('saveDir')).then((h) => { savedDir = h || null; renderPanelIf('video'); }).catch(() => {});
    async function pickSaveDir() {
        try {
            S.saveDir = await window.showDirectoryPicker({ id: 'fractaloscope-videos', mode: 'readwrite' });
            savedDir = S.saveDir;
            idb('readwrite', (st) => st.put(S.saveDir, 'saveDir')).catch(() => {});
        } catch (_) { /* abgebrochen: dann Downloads */ }
    }
    // Beim ersten Einreihen (Klick nötig): gemerkten Ordner wieder freigeben oder einmal einen wählen
    async function ensureSaveDir() {
        if (!CAN_DIR || S.saveDir || dirAsked) return;
        dirAsked = true;
        if (savedDir) {
            try {
                let p = await savedDir.queryPermission({ mode: 'readwrite' });
                if (p !== 'granted') p = await savedDir.requestPermission({ mode: 'readwrite' });
                if (p === 'granted') { S.saveDir = savedDir; return; }
            } catch (_) { /* Ordner weg: neu wählen */ }
        }
        toast(t('qFolderAsk'));
        await pickSaveDir();
    }
    // CRC-32 (für die ZIP-Datei)
    const CRC_T = (() => { const tb = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; tb[n] = c >>> 0; } return tb; })();
    function crc32(bytes) { let c = 0xffffffff; for (let i = 0; i < bytes.length; i++) c = CRC_T[(c ^ bytes[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
    const memVideos = new Map(); // Ersatz, wenn der Browser-Dateispeicher (OPFS) nicht beschreibbar ist
    async function opfsDir() {
        if (!navigator.storage || !navigator.storage.getDirectory || !('createWritable' in (window.FileSystemFileHandle || function () {}).prototype)) return null;
        try { return await (await navigator.storage.getDirectory()).getDirectoryHandle('fraktaloskop-videos', { create: true }); } catch (_) { return null; }
    }
    async function collectVideo(job, blob, bytes, name) {
        const crc = crc32(bytes), key = job.id + name.slice(name.lastIndexOf('.'));
        const dir = await opfsDir();
        if (dir) {
            try {
                const ws = await (await dir.getFileHandle(key, { create: true })).createWritable();
                await ws.write(blob); await ws.close();
                job.stored = { opfs: true, key, name, size: blob.size, crc };
                return;
            } catch (err) { console.warn('Fractaloscope: Browser-Speicher voll oder gesperrt, behalte Video im Arbeitsspeicher', err); }
        }
        memVideos.set(job.id, blob);
        job.stored = { opfs: false, key, name, size: blob.size, crc };
    }
    async function storedBlob(job) {
        if (!job.stored) return null;
        if (!job.stored.opfs) return memVideos.get(job.id) || null;
        try { return await (await (await opfsDir()).getFileHandle(job.stored.key)).getFile(); } catch (_) { return null; }
    }
    async function dropStored(job) {
        if (!job || !job.stored) return;
        if (job.stored.opfs) { try { await (await opfsDir()).removeEntry(job.stored.key); } catch (_) { /* schon weg */ } }
        memVideos.delete(job.id);
        job.stored = null;
    }
    const collectedJobs = () => S.queue.filter((j) => j.status === 'done' && j.stored);
    // ZIP ohne Kompression (Videos sind schon komprimiert). Die Dateien werden nur als Blob-Teile
    // aneinandergehängt, also nicht in den Arbeitsspeicher geladen. Über 3,9 GB: mehrere ZIPs.
    function zipParts(entries) {
        const enc = new TextEncoder(), parts = [], central = [];
        let off = 0;
        const d = new Date(), dosT = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1), dosD = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
        for (const e of entries) {
            const nm = enc.encode(e.name), lh = new DataView(new ArrayBuffer(30));
            lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true); lh.setUint16(8, 0, true);
            lh.setUint16(10, dosT, true); lh.setUint16(12, dosD, true); lh.setUint32(14, e.crc, true);
            lh.setUint32(18, e.blob.size, true); lh.setUint32(22, e.blob.size, true); lh.setUint16(26, nm.length, true); lh.setUint16(28, 0, true);
            parts.push(lh.buffer, nm, e.blob);
            const ch = new DataView(new ArrayBuffer(46));
            ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true); ch.setUint16(10, 0, true);
            ch.setUint16(12, dosT, true); ch.setUint16(14, dosD, true); ch.setUint32(16, e.crc, true);
            ch.setUint32(20, e.blob.size, true); ch.setUint32(24, e.blob.size, true); ch.setUint16(28, nm.length, true);
            ch.setUint32(42, off, true);
            central.push(ch.buffer, nm);
            off += 30 + nm.length + e.blob.size;
        }
        const cdSize = central.reduce((a, b) => a + (b.byteLength || b.length), 0), end = new DataView(new ArrayBuffer(22));
        end.setUint32(0, 0x06054b50, true); end.setUint16(8, entries.length, true); end.setUint16(10, entries.length, true);
        end.setUint32(12, cdSize, true); end.setUint32(16, off, true);
        return new Blob([...parts, ...central, end.buffer], { type: 'application/zip' });
    }
    async function downloadCollected() {
        const jobs = collectedJobs();
        if (!jobs.length) return;
        toast(t('qZipping'));
        const entries = [], used = new Set();
        for (const j of jobs) {
            const blob = await storedBlob(j);
            if (!blob) { j.stored = null; continue; }
            let nm = j.stored.name, k = 2;
            while (used.has(nm)) nm = j.stored.name.replace(/(\.\w+)$/, '-' + k++ + '$1');
            used.add(nm);
            entries.push({ name: nm, blob, crc: j.stored.crc });
        }
        saveQueue();
        if (!entries.length) { renderPanelIf('video'); return; }
        const groups = [[]]; let size = 0;
        for (const e of entries) {
            if (size + e.blob.size > 3.9e9 && groups[groups.length - 1].length) { groups.push([]); size = 0; }
            groups[groups.length - 1].push(e); size += e.blob.size;
        }
        const stamp = new Date().toISOString().slice(0, 16).replace(/[-:T]/g, (c) => (c === 'T' ? '-' : c === ':' ? 'h' : '-'));
        groups.forEach((g, gi) => {
            const a = document.createElement('a');
            a.href = URL.createObjectURL(zipParts(g));
            a.download = `fractaloscope-videos-${stamp}${groups.length > 1 ? '-' + (gi + 1) : ''}.zip`;
            document.body.appendChild(a); a.click(); a.remove();
            setTimeout(() => URL.revokeObjectURL(a.href), 120000);
        });
        toast(t('qZipDone', { n: entries.length }));
    }
    function queuePanel() {
        if (!S.queue.length) return '';
        const label = { wait: t('qWait'), run: t('qRun'), done: t('qDone'), fail: t('qFail'), stopped: t('qStopped') };
        const color = { wait: 'text-slate-400', run: 'text-neon-cyan', done: 'text-emerald-400', fail: 'text-rose-400', stopped: 'text-slate-500' };
        const fmtName = { hd720: '720p', hd: 'Full HD', vertical: '9:16', square: '1:1', '4k': '4K' };
        const qName = { draft: t('qDraft'), good: t('qGood'), best: t('qBest') };
        const waiting = S.queue.some((j) => j.status === 'wait');
        const finished = S.queue.some((j) => ['done', 'fail', 'stopped'].includes(j.status));
        const btn = (act, id, icon, title, dis) => `<button data-qact="${act}" data-id="${id}" class="icon-btn !p-1.5" title="${esc(title)}" ${dis ? 'disabled' : ''}><i class="ph ${icon}"></i></button>`;
        return `
            <div class="pt-3 border-t border-slate-800" id="queue">
                <div class="flex items-center justify-between mb-2">
                    <span class="text-[11px] uppercase tracking-widest text-slate-500">${t('queue')} (${S.queue.length})</span>
                    <div class="flex gap-1">
                        ${queueBusy() && S.queueOn ? `<button data-qact="pause" class="icon-btn !py-1 !text-[10px]"><i class="ph ph-pause"></i>${t('queuePause')}</button>` : ''}
                        ${(!queueBusy() || !S.queueOn) && waiting ? `<button data-qact="start" class="icon-btn !py-1 !text-[10px] !text-neon-cyan !border-neon-cyan"><i class="ph ph-play"></i>${t('queueStart')}</button>` : ''}
                        ${finished ? `<button data-qact="clear" class="icon-btn !py-1 !text-[10px]"><i class="ph ph-broom"></i>${t('qClearDone')}</button>` : ''}
                    </div>
                </div>
                ${queueBusy() && !S.queueOn ? `<p class="text-[11px] text-amber-300/80 mb-2">${t('queuePaused')}</p>` : ''}
                <div class="space-y-2">${S.queue.map((j, i) => {
                    const a = j.anim, n = (a.moments || []).length, part = a.part > 1 ? ' · ' + t('part') + ' ' + a.part : '';
                    const run = j.status === 'run', pct = run && j.total ? Math.floor(100 * j.done / j.total) : 0;
                    return `<div class="border ${run ? 'border-neon-cyan/60' : 'border-slate-800'} p-1.5" data-job="${j.id}">
                        <div class="flex items-center gap-2">
                            ${j.thumb ? `<img src="${j.thumb}" alt="" class="w-14 h-8 object-cover bg-black shrink-0">` : '<span class="w-14 h-8 bg-slate-900 shrink-0"></span>'}
                            <div class="min-w-0 flex-1">
                                <div class="text-xs text-slate-200 truncate">${i + 1}. ${esc(j.base.name || t('untitled'))}${esc(part)}</div>
                                <div class="text-[10px] font-mono text-slate-500 truncate">${t('qInfo', { fmt: fmtName[a.fmt] || a.fmt, d: a.duration, fps: a.fps, q: qName[a.q] || a.q })} · ${t('qMoments', { n })}</div>
                            </div>
                            <span class="text-[10px] uppercase tracking-wider ${color[j.status]} shrink-0">${label[j.status]}</span>
                        </div>
                        ${run ? `<div class="mt-1.5"><div class="h-1 bg-slate-800"><div id="q-bar" class="h-full bg-neon-cyan" style="width:${pct}%"></div></div><p id="q-status" class="text-[10px] font-mono text-slate-400 mt-1">${esc(j.note || '…')}</p></div>` : ''}
                        ${j.status === 'done' && j.file ? `<p class="text-[10px] font-mono text-slate-500 mt-1 truncate">${esc(j.file)}${S.collect ? ' · ' + (j.stored ? t('qCollected') : t('qLost')) : ''}</p>` : ''}
                        <div class="flex gap-1 mt-1.5 justify-end">
                            ${btn('load', j.id, 'ph-pencil-simple', t('qLoad'))}
                            ${btn('cont', j.id, 'ph-arrow-bend-down-right', t('qCont'))}
                            ${j.status === 'wait' ? btn('up', j.id, 'ph-arrow-up', t('qUp'), !S.queue.slice(0, i).some((x) => x.status === 'wait')) : ''}
                            ${['done', 'fail', 'stopped'].includes(j.status) ? btn('retry', j.id, 'ph-arrow-counter-clockwise', t('qRetry')) : ''}
                            ${run ? btn('cancel', j.id, 'ph-stop', t('qCancel')) : btn('remove', j.id, 'ph-trash', t('remove'))}
                        </div>
                    </div>`;
                }).join('')}</div>
                ${CAN_DIR ? `<div class="mt-3 flex items-center gap-2">
                    <button data-qact="folder" class="icon-btn shrink-0"><i class="ph ph-folder-open"></i>${S.saveDir || savedDir ? t('qFolderChange') : t('qFolder')}</button>
                    <span class="text-[10px] text-slate-500">${S.saveDir || savedDir ? esc(t('qFolderSet', { name: (S.saveDir || savedDir).name })) : t('qFolderHint')}</span></div>`
                    : `<p class="text-[10px] text-slate-500 mt-3 leading-relaxed">${t('qCollect')}</p>
                       ${collectedJobs().length ? `<button data-qact="zip" class="w-full icon-btn justify-center mt-2 !text-neon-cyan !border-neon-cyan"><i class="ph ph-file-zip"></i>${t('qCollectBtn', { n: collectedJobs().length })}</button>` : ''}`}
                <p class="text-[11px] text-slate-500 mt-2 leading-relaxed">${t('qHint')}</p>
            </div>`;
    }
    // Momente eines Eintrags in den Editor holen (auch während er läuft)
    function loadJobAnim(job, quiet) {
        const mine = S.anim.moments.length, a = sanitizeAnim(job.anim);
        if (!quiet && mine && animKey(S.anim) !== animKey(a) && !isQueued(S.anim)
            && !window.confirm(t('qLoadConfirm', { n: a.moments.length, m: mine }))) return false;
        stopPreview();
        S.anim = a;
        saveAnim();
        setAspect(ASPECT_OF_VIDEO[a.fmt]);
        return true;
    }
    panel.addEventListener('click', async (e) => {
        const b = e.target.closest('[data-qact]');
        if (!b || b.disabled || S.tab !== 'video') return;
        const id = b.dataset.id, i = S.queue.findIndex((j) => j.id === id), job = S.queue[i];
        switch (b.dataset.qact) {
            case 'start': await ensureSaveDir(); S.queueOn = true; runQueue(); break;
            case 'zip': downloadCollected(); return;
            case 'pause': S.queueOn = false; break;
            case 'clear':
                for (const j of S.queue) if (j.status !== 'wait' && j.status !== 'run') await dropStored(j);
                S.queue = S.queue.filter((j) => j.status === 'wait' || j.status === 'run');
                break;
            case 'cancel': if (job && job.status === 'run') cancelVideo(); break;
            case 'remove': if (job && job.status !== 'run') { await dropStored(job); S.queue.splice(i, 1); } break;
            case 'retry': if (job && job.status !== 'run') { await dropStored(job); S.queue.splice(i, 1); job.status = 'wait'; job.file = ''; S.queue.push(job); S.queueOn = true; runQueue(); } break;
            case 'up': {
                let k = i - 1; while (k >= 0 && S.queue[k].status !== 'wait') k--;
                if (job && k >= 0) { S.queue.splice(i, 1); S.queue.splice(k, 0, job); }
                break;
            }
            case 'load': if (job && loadJobAnim(job)) toast(t('qLoaded')); break;
            case 'cont': if (job && loadJobAnim(job)) continueVideo(true); break;
            case 'folder': dirAsked = true; await pickSaveDir(); break;
            default: return;
        }
        saveQueue(); renderPanel();
    });

    panel.addEventListener('click', (e) => {
        const b = e.target.closest('[data-vact],[data-vfps],[data-vfmt],[data-vq],[data-vpace]');
        if (!b || b.disabled || S.tab !== 'video') return;
        const A = S.anim;
        if (b.dataset.vfps) { A.fps = +b.dataset.vfps; saveAnim(); renderPanel(); return; }
        if (b.dataset.vfmt) { A.fmt = b.dataset.vfmt; saveAnim(); setAspect(ASPECT_OF_VIDEO[A.fmt]); renderPanel(); return; }
        if (b.dataset.vq) { A.q = b.dataset.vq; saveAnim(); renderPanel(); return; }
        if (b.dataset.vpace) { A.pace = b.dataset.vpace; saveAnim(); renderPanel(); return; }
        const i = +b.dataset.i;
        switch (b.dataset.vact) {
            case 'add': stopPreview(); A.moments.push({ recipe: clone(S.recipe), thumb: thumbNow() }); break;
            case 'update': stopPreview(); A.moments[i] = { recipe: clone(S.recipe), thumb: thumbNow() }; break;
            case 'show':
                stopPreview();
                S.recipe = clone(A.moments[i].recipe); S.sel = 0;
                commit(); sendLook(); requestRender(false);
                break;
            case 'up': if (i > 0) { const m = A.moments.splice(i, 1)[0]; A.moments.splice(i - 1, 0, m); } break;
            case 'del': A.moments.splice(i, 1); if (!A.moments.length) A.part = 1; break;
            case 'centerall': {
                stopPreview();
                const [vw0, vh0] = videoSize();
                let n = 0;
                for (const m of A.moments) {
                    // Nur Momente, die das Fraktal (fast) ganz zeigen; Nahaufnahmen einer Zoom-Reise bleiben
                    if (C.shareInView(m.recipe, m.recipe.view, vw0 / vh0) < 0.85) continue;
                    if (centerRecipe(m.recipe)) { m.thumb = recipeThumb(m.recipe); n++; }
                }
                toast(t('centerAllDone', { n, m: A.moments.length }) + (n < A.moments.length ? ' ' + t('centerAllSkip') : ''));
                break;
            }
            case 'continue': continueVideo(false); return;
            case 'zoomtrip': {
                if (A.moments.length && !window.confirm(t('zoomTripReplace', { m: A.moments.length }))) return;
                stopPreview();
                const start = clone(S.recipe);
                start.view = C.fitView(start, VW / VH);
                A.moments = [{ recipe: start, thumb: A.moments[0] ? A.moments[0].thumb : thumbNow() }, { recipe: clone(S.recipe), thumb: thumbNow() }];
                break;
            }
            case 'preview': if (S.previewRecipe) stopPreview(); else startPreview(); return;
            case 'render': enqueue(); return;
            default: return;
        }
        saveAnim(); renderPanel();
    });
    panel.addEventListener('input', (e) => {
        const k = e.target.dataset.k;
        if (!k || !k.startsWith('a.')) return;
        const A = S.anim, el = e.target, out = el.parentElement.querySelector('output');
        if (k === 'a.cycles') { A.cycles = +el.value; if (out) out.textContent = A.cycles ? t('flowTurns', { n: A.cycles }) : t('flowOff'); }
        else if (k === 'a.duration') { A.duration = +el.value; if (out) out.textContent = A.duration + ' s'; }
        else if (k === 'a.loop') A.loop = el.checked;
        else if (k === 'a.bounce') { A.bounce = +el.value; if (out) out.textContent = bounceText(A.bounce); }
        saveAnim();
    });

    // Vorschau: grob, aber in Echtzeit in der Bühne
    let previewRaf = 0, previewT0 = 0;
    function startPreview() {
        stopPreview();
        previewT0 = performance.now();
        const step = (now) => {
            const T = (now - previewT0) / (S.anim.duration * 1000);
            if (T >= 1) { previewT0 = now; }
            S.previewRecipe = FractalAnim.sample(animSpec(), S.recipe, Math.min(1, Math.max(0, T >= 1 ? 0 : T)));
            requestRender(true);
            previewRaf = requestAnimationFrame(step);
        };
        S.previewRecipe = FractalAnim.sample(animSpec(), S.recipe, 0);
        previewRaf = requestAnimationFrame(step);
        renderPanelIf('video');
    }
    function stopPreview() {
        if (!S.previewRecipe && !previewRaf) return;
        cancelAnimationFrame(previewRaf); previewRaf = 0;
        S.previewRecipe = null;
        requestRender(false);
        renderPanelIf('video');
    }

    function loadScript(src) {
        return new Promise((res, rej) => {
            if (document.querySelector(`script[src="${src}"]`)) return res();
            const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej;
            document.head.appendChild(s);
        });
    }
    // Passendes Format finden: MP4 (H.264), sonst WebM (VP9/VP8)
    async function pickCodec(w, h, fps, bitrate) {
        const cands = [
            { container: 'mp4', codec: 'avc1.640034', mux: 'avc', mime: 'video/mp4', lib: 'https://cdn.jsdelivr.net/npm/mp4-muxer@5.2.2/build/mp4-muxer.min.js' },
            { container: 'webm', codec: 'vp09.00.51.08', mux: 'V_VP9', mime: 'video/webm', lib: 'https://cdn.jsdelivr.net/npm/webm-muxer@5.1.4/build/webm-muxer.min.js' },
            { container: 'webm', codec: 'vp8', mux: 'V_VP8', mime: 'video/webm', lib: 'https://cdn.jsdelivr.net/npm/webm-muxer@5.1.4/build/webm-muxer.min.js' },
        ];
        for (const c of cands) {
            try {
                const r = await VideoEncoder.isConfigSupported({ codec: c.codec, width: w, height: h, bitrate, framerate: fps });
                if (r.supported) return c;
            } catch (_) { /* nächster */ }
        }
        return null;
    }
    const fmtTime = (sec) => { sec = Math.max(0, Math.round(sec)); const m = Math.floor(sec / 60); return m ? `${m} min ${String(sec % 60).padStart(2, '0')} s` : `${sec} s`; };

    // Laufendes Video der Warteschlange abbrechen (die Warteschlange macht mit dem nächsten weiter)
    function cancelVideo() {
        const v = S.video; if (!v) return;
        v.cancelled = true;
        if (v.job) v.job.status = 'stopped';
        v.workers.forEach((w) => w.terminate());
        try { if (v.encoder && v.encoder.state !== 'closed') v.encoder.close(); } catch (_) { /* ignore */ }
        if (v.abort) v.abort();
        requestRender(false);
        renderPanelIf('video');
    }

    // Fortsetzung: neue Momente beginnen genau am Endbild der jetzigen (letzter Moment, bei Schleife der erste)
    function continueVideo(fromQueue) {
        const A = S.anim;
        if (!(A.moments.length || A.cycles)) return;
        // Schon in der Warteschlange? Dann ist nichts verloren, keine Rückfrage nötig.
        if (!fromQueue && !isQueued(A) && !window.confirm(t('contConfirm'))) return;
        stopPreview();
        const ms = A.moments;
        const end = clone(ms.length ? (A.loop && ms.length > 1 ? ms[0] : ms[ms.length - 1]).recipe : S.recipe);
        // Farbfluss mitnehmen, ohne Zoom-Puls: den setzt der neue Teil am ersten Moment selbst wieder auf
        end.look.offset = FractalAnim.sample(Object.assign(animSpec(), { bounce: 0 }), S.recipe, 1).look.offset;
        end.name = S.recipe.name;
        const prev = A.part;
        A.part = prev + 1;
        S.recipe = clone(end); S.sel = 0; S.galleryId = null;
        commit(); sendLook(); requestRender(false);
        A.moments = [{ recipe: clone(end), thumb: thumbNow() }];
        saveAnim(); renderPanelIf('video');
        toast(t('contDone', { n: A.part, p: prev }));
    }

    // Ein Video der Warteschlange berechnen. Ergebnis: 'done' | 'fail' | 'stopped' | 'unsupported'
    async function renderJob(job) {
        if (!('VideoEncoder' in window)) return 'unsupported';
        const A = sanitizeAnim(job.anim), [w, h] = VIDEO_FORMATS[A.fmt] || VIDEO_FORMATS.hd, fps = A.fps;
        const total = Math.max(1, Math.round(A.duration * fps));
        const bitrate = Math.min(80e6, Math.round(w * h * fps * 0.25));
        const spec = { moments: A.moments.map((m) => m.recipe), loop: A.loop, pace: A.pace, bounce: A.bounce, duration: A.duration, cycles: A.cycles };
        const base = clone(job.base), spp = VIDEO_Q[A.q] || 8, part = A.part;
        const v = { workers: [], cancelled: false, encoder: null, job };
        S.video = v;
        job.total = total;
        worker.postMessage({ type: 'stop' }); // Vorschau pausieren; sie läuft wieder an, sobald man etwas ändert
        const status = (i, eta) => {
            job.done = i;
            job.note = t('videoProgress', { i, n: total, eta: eta == null ? '…' : fmtTime(eta) });
            const b = $('q-bar'), s = $('q-status');
            if (b) b.style.width = Math.floor(100 * i / total) + '%';
            if (s) s.textContent = job.note;
        };
        status(0, null);
        try {
            const codec = await pickCodec(w, h, fps, bitrate);
            if (!codec) return 'unsupported';
            await loadScript(codec.lib);
            if (v.cancelled) return 'stopped';
            const M = codec.container === 'mp4' ? window.Mp4Muxer : window.WebMMuxer;
            const target = new M.ArrayBufferTarget();
            const muxer = codec.container === 'mp4'
                ? new M.Muxer({ target, video: { codec: codec.mux, width: w, height: h, frameRate: fps }, fastStart: 'in-memory' })
                : new M.Muxer({ target, video: { codec: codec.mux, width: w, height: h, frameRate: fps } });
            let encErr = null;
            const encoder = new VideoEncoder({ output: (chunk, meta) => muxer.addVideoChunk(chunk, meta), error: (e) => { encErr = e; } });
            v.encoder = encoder;
            encoder.configure({ codec: codec.codec, width: w, height: h, bitrate, framerate: fps, latencyMode: 'quality' });

            const n = Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 2) - 1));
            const pending = new Map();
            let next = 0, encoded = 0;
            const t0 = performance.now();
            await new Promise((resolve, reject) => {
                v.abort = () => reject(new Error('cancelled'));
                const idle = [];
                const assign = (wk) => {
                    if (v.cancelled) return;
                    if (next >= total || next - encoded >= n * 3) { idle.push(wk); return; }
                    const i = next++;
                    const rec = FractalAnim.sample(spec, base, total === 1 ? 0 : i / (total - 1));
                    wk.postMessage({ type: 'still', id: 1, idx: i, recipe: rec, w, h, spp });
                };
                for (let k = 0; k < n; k++) {
                    const wk = new Worker('js/flame-worker.js');
                    v.workers.push(wk);
                    wk.onerror = (e) => reject(e);
                    wk.onmessage = (e) => {
                        if (v.cancelled) return;
                        const m = e.data;
                        if (m.type !== 'still' || m.idx < 0) return;
                        pending.set(m.idx, m.pixels);
                        while (pending.has(encoded)) {
                            const px = pending.get(encoded); pending.delete(encoded);
                            const frame = new VideoFrame(new Uint8Array(px), { format: 'RGBA', codedWidth: w, codedHeight: h, timestamp: Math.round(encoded * 1e6 / fps), duration: Math.round(1e6 / fps) });
                            encoder.encode(frame, { keyFrame: encoded % (fps * 2) === 0 });
                            frame.close();
                            encoded++;
                        }
                        if (encErr) { reject(encErr); return; }
                        const el = (performance.now() - t0) / 1000;
                        status(encoded, encoded ? el / encoded * (total - encoded) : null);
                        if (encoded >= total) { resolve(); return; }
                        assign(wk);
                        while (idle.length && next < total && next - encoded < n * 3) assign(idle.shift());
                    };
                    wk.postMessage({ type: 'still', id: 0, idx: -1, recipe: base, w: 8, h: 8, spp: 0, seed: 1 + k * 7919 }); // Zufallszustand je Worker
                    assign(wk);
                }
            });
            if (v.cancelled) return 'stopped';
            await encoder.flush();
            encoder.close();
            muxer.finalize();
            v.workers.forEach((wk) => wk.terminate());
            if (v.cancelled) return 'stopped';
            const blob = new Blob([target.buffer], { type: codec.mime });
            const slug = (base.name || t('title')).toLowerCase().normalize('NFKD').replace(/[^\w]+/g, '-').replace(/^-|-$/g, '') || 'fraktal';
            job.file = await saveVideoFile(blob, `fractaloscope-${slug}${part > 1 ? '-' + t('part') + part : ''}-${w}x${h}-${fps}fps.${codec.container}`, job, new Uint8Array(target.buffer));
            toast(S.collect ? t('qSaved', { name: job.file }) + ' (' + t('qCollected') + ')' : S.saveDir ? t('qSaved', { name: job.file }) : t('videoDone'));
            return 'done';
        } catch (err) {
            v.workers.forEach((wk) => wk.terminate());
            try { if (v.encoder && v.encoder.state !== 'closed') v.encoder.close(); } catch (_) { /* ignore */ }
            if (v.cancelled) return 'stopped';
            console.warn('Fractaloscope: Video fehlgeschlagen', err);
            return 'fail';
        } finally {
            if (S.video === v) S.video = null;
        }
    }

    // ─── Meine Galerie (Firestore: nur Rezepte + Mini-Vorschau, höchstens 200) ───
    const GALLERY_MAX = 200;
    // Admins (wie in firestore.rules: Admin-E-Mail oder admin-Claim, immer mit zweitem Faktor) haben keine Grenze
    const ADMIN_EMAILS = ['exinia@fraustrohbach.de', 'katadvaya@fraustrohbach.de'];
    async function checkAdmin(u) {
        try {
            const r = await u.getIdTokenResult();
            const c = r.claims || {};
            const twoFactor = ['passkey', 'totp'].includes(c.secondFactor);
            S.isAdmin = twoFactor && ((u.email && ADMIN_EMAILS.includes(u.email.toLowerCase())) || c.admin === true);
        } catch (_) { S.isAdmin = false; }
        // Admin-Paletten liegen in Firestore und sind nur für Admins lesbar
        if (S.isAdmin) await loadAdminPalettes(); else S.adminPalettes = [];
        renderPanelIf('start', 'color');
        if (!$('save-modal').classList.contains('hidden')) renderSave();
    }
    const galleryLimit = () => (S.isAdmin ? Infinity : GALLERY_MAX);
    const usedText = () => (S.isAdmin ? t('usedAdmin', { n: S.galleryCount }) : t('used', { n: S.galleryCount, max: GALLERY_MAX }));
    let db = null;
    try { db = firebase.firestore(); } catch (_) { db = null; }
    const userDoc = () => db.collection('fraktaloskop').doc(S.user.uid);
    const fractalsCol = () => userDoc().collection('fractals');
    const fmtDate = (ts) => { try { return ts && ts.toDate ? ts.toDate().toLocaleDateString(lang === 'de' ? 'de-DE' : 'en-GB') : ''; } catch (_) { return ''; } };

    function galleryHtml() {
        let body;
        if (S.galleryLoading && !S.gallery) body = `<p class="text-[11px] text-slate-500">${t('galleryLoading')}</p>`;
        else if (S.galleryError) body = `<p class="text-[11px] text-neon-rose">${t('galleryError')}</p>`;
        else if (!S.gallery || !S.gallery.length) body = `<p class="text-[11px] text-slate-500 leading-relaxed">${t('galleryEmpty')}</p>`;
        else body = `<div class="grid grid-cols-2 gap-3">${S.gallery.map((g) => `
            <div class="relative group border ${g.id === S.galleryId ? 'border-neon-cyan/70' : 'border-slate-800 hover:border-neon-cyan/60'} bg-[#020617]">
                <button data-gact="open" data-id="${esc(g.id)}" class="block w-full text-left">
                    <img src="${esc(g.thumb)}" alt="" class="w-full aspect-video object-cover block bg-black">
                    <span class="block px-2 pt-1.5 text-[11px] uppercase tracking-wider text-slate-300 truncate">${esc(g.name || t('untitled'))}</span>
                    <span class="block px-2 pb-1.5 text-[10px] text-slate-500 flex items-center gap-1">${fmtDate(g.updatedAt)}${g.anim ? ` · <i class="ph ph-film-strip" title="${t('hasVideo')}"></i>` : ''}</span>
                </button>
                <button data-gact="delete" data-id="${esc(g.id)}" class="absolute top-1 right-1 bg-[#020617]/80 text-slate-400 hover:text-neon-rose p-1 opacity-80 group-hover:opacity-100" title="${t('remove')}"><i class="ph ph-trash"></i></button>
            </div>`).join('')}</div>`;
        return `<div class="space-y-2">
            <div class="flex items-baseline justify-between"><span class="text-[11px] uppercase tracking-widest text-slate-500">${t('myGallery')}</span>
            ${S.gallery ? `<span class="text-[10px] font-mono text-slate-500">${usedText()}</span>` : ''}</div>
            ${body}</div>`;
    }

    // Galerie neu laden lassen; ältere, noch laufende Ladevorgänge werden verworfen
    function invalidateGallery() { S.galleryGen = (S.galleryGen || 0) + 1; S.gallery = null; S.galleryLoading = false; }
    async function loadGallery() {
        if (!db || !S.user) return;
        const gen = S.galleryGen = (S.galleryGen || 0) + 1;
        S.galleryLoading = true; S.galleryError = false;
        renderPanelIf('start');
        try {
            const [snap, meta] = await Promise.all([fractalsCol().orderBy('updatedAt', 'desc').limit(S.isAdmin ? 2000 : GALLERY_MAX).get(), userDoc().get()]);
            if (gen !== S.galleryGen) return;
            S.gallery = snap.docs.map((d) => Object.assign({ id: d.id }, d.data()));
            S.galleryCount = meta.exists ? (meta.data().count || 0) : 0;
        } catch (err) {
            if (gen !== S.galleryGen) return;
            S.galleryError = true;
        }
        S.galleryLoading = false;
        renderPanelIf('start');
    }

    function fractalData(name, withAnim) {
        const r = clone(S.recipe); r.name = name;
        return {
            name,
            recipe: JSON.stringify(r),
            anim: withAnim && (S.anim.moments.length || S.anim.cycles) ? JSON.stringify(animForStore(S.anim)) : null,
            thumb: recipeThumb(r, 192, 108, 24),
            updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
        };
    }
    async function saveFractal(asNew) {
        if (!db || !S.user) return;
        const name = (($('save-name') || {}).value || '').trim().slice(0, 60) || t('untitled');
        const withAnim = !!(($('save-anim') || {}).checked);
        const btns = document.querySelectorAll('#save-body button'); btns.forEach((b) => { b.disabled = true; });
        try {
            const data = fractalData(name, withAnim);
            if (!asNew && S.galleryId) {
                await fractalsCol().doc(S.galleryId).update(data);
            } else {
                const ref = fractalsCol().doc();
                await db.runTransaction(async (tx) => {
                    const meta = await tx.get(userDoc());
                    const count = meta.exists ? (meta.data().count || 0) : 0;
                    if (count >= galleryLimit()) throw new Error('limit');
                    tx.set(ref, Object.assign({ createdAt: firebase.firestore.FieldValue.serverTimestamp() }, data));
                    tx.set(userDoc(), { count: count + 1, lastId: ref.id });
                });
                S.galleryId = ref.id;
            }
            S.recipe.name = name;
            commit();
            closeSave();
            toast(t('saved'));
            invalidateGallery();
            if (S.tab === 'start') loadGallery();
        } catch (err) {
            console.warn('Fractaloscope: Speichern fehlgeschlagen', err);
            btns.forEach((b) => { b.disabled = false; });
            toast(err && err.message === 'limit' ? t('limitReached', { max: GALLERY_MAX }) : t('saveFailed'));
        }
    }
    async function deleteFractal(id) {
        const g = (S.gallery || []).find((x) => x.id === id);
        if (!g || !window.confirm(t('confirmDelete', { name: g.name || t('untitled') }))) return;
        try {
            await db.runTransaction(async (tx) => {
                const meta = await tx.get(userDoc());
                const count = meta.exists ? (meta.data().count || 0) : 0;
                tx.delete(fractalsCol().doc(id));
                tx.set(userDoc(), { count: Math.max(0, count - 1), lastId: id });
            });
            if (S.galleryId === id) S.galleryId = null;
            toast(t('deleted'));
        } catch (_) { toast(t('saveFailed')); }
        loadGallery();
    }
    function openFractal(id) {
        const g = (S.gallery || []).find((x) => x.id === id);
        if (!g) return;
        let r = null, a = null;
        try { r = sanitize(JSON.parse(g.recipe)); } catch (_) { r = null; }
        if (!r || !r.frames.length) { toast(t('galleryError')); return; }
        try { a = g.anim ? sanitizeAnim(JSON.parse(g.anim)) : null; } catch (_) { a = null; }
        stopPreview();
        S.recipe = r; S.sel = 0; S.addingBlock = false; S.galleryId = id;
        // Video-Momente verschwinden nie von selbst: Ein Fraktal ohne Video lässt sie stehen,
        // eines mit eigenem Video ersetzt sie nur nach Rückfrage (wenn schon Momente da sind).
        if (a && (a.moments.length || a.cycles)) {
            const m = S.anim.moments.length;
            if (!m || window.confirm(t('replaceMoments', { n: a.moments.length, m }))) { S.anim = a; saveAnim(); }
        }
        commit(); sendLook(); requestRender(false);
        renderPanel();
        toast(t('opened', { name: r.name || t('untitled') }));
    }
    panel.addEventListener('click', (e) => {
        const b = e.target.closest('[data-gact]');
        if (!b || S.tab !== 'start') return;
        if (b.dataset.gact === 'open') openFractal(b.dataset.id);
        else if (b.dataset.gact === 'delete') deleteFractal(b.dataset.id);
    });

    // Speichern-Dialog
    $('btn-save').onclick = openSave;
    $('save-close').onclick = closeSave;
    $('save-modal').addEventListener('click', (e) => { if (e.target.id === 'save-modal') closeSave(); });
    function openSave() {
        if (!S.user) return;
        const m = $('save-modal'); m.classList.remove('hidden'); m.classList.add('flex');
        renderSave();
        if (!S.gallery && !S.galleryLoading) loadGallery().then(() => { if (!$('save-modal').classList.contains('hidden')) renderSave(); });
        setTimeout(() => { const n = $('save-name'); if (n) n.focus(); }, 50);
    }
    function closeSave() { const m = $('save-modal'); if (!m) return; m.classList.add('hidden'); m.classList.remove('flex'); $('save-body').innerHTML = ''; }
    function renderSave() {
        const cur = S.galleryId && (S.gallery || []).find((x) => x.id === S.galleryId);
        // Bereits Eingetipptes behalten, wenn der Dialog nach dem Laden der Galerie neu aufgebaut wird
        const typed = $('save-name') ? $('save-name').value : null;
        const nMom = S.anim.moments.length;
        const hasAnim = !!(nMom || S.anim.cycles);
        // Vorbelegt nur, wenn das geöffnete Fraktal schon ein Video hatte (sonst würde Überschreiben es löschen)
        const animChecked = hasAnim && ($('save-anim') ? $('save-anim').checked : !!(cur && cur.anim));
        const hadFocus = document.activeElement && document.activeElement.id === 'save-name';
        const oldInput = $('save-name');
        $('save-body').innerHTML = `
            <label class="block mb-4">
                <div class="label-row"><span>${t('name')}</span></div>
                <input id="save-name" type="text" maxlength="60" value="${esc(typed != null ? typed : (S.recipe.name || ''))}" placeholder="${t('namePh')}" class="w-full bg-[#020617] border border-slate-800 focus:border-neon-cyan outline-none px-3 py-2 text-sm text-white">
            </label>
            <label class="flex items-center gap-2 text-xs mb-4 ${hasAnim ? 'text-slate-300 cursor-pointer' : 'text-slate-600 cursor-not-allowed'}"><input id="save-anim" type="checkbox" ${animChecked ? 'checked' : ''} ${hasAnim ? '' : 'disabled'} class="accent-cyan-500"> ${hasAnim ? t('saveWithVideo', { n: nMom }) : t('saveNoVideo')}</label>
            ${S.gallery ? `<p class="text-[11px] font-mono text-slate-500 mb-4">${usedText()}</p>` : ''}
            <div class="flex flex-col gap-2">
                ${cur ? `<button data-save="over" class="border border-neon-cyan text-neon-cyan bg-neon-cyan/10 hover:bg-neon-cyan/20 py-2.5 uppercase tracking-widest text-xs flex items-center justify-center gap-2"><i class="ph ph-floppy-disk"></i>${esc(t('saveOver', { name: cur.name || t('untitled') }))}</button>` : ''}
                <button data-save="new" class="${cur ? 'icon-btn justify-center' : 'border border-neon-cyan text-neon-cyan bg-neon-cyan/10 hover:bg-neon-cyan/20 py-2.5 uppercase tracking-widest text-xs flex items-center justify-center gap-2'}"><i class="ph ph-plus"></i>${t('saveNew')}</button>
            </div>`;
        // Eingabefeld weiterverwenden: Tippen (auch mitten im Neuaufbau) geht so nie verloren
        if (oldInput) $('save-name').replaceWith(oldInput);
        $('save-body').querySelectorAll('[data-save]').forEach((b) => { b.onclick = () => saveFractal(b.dataset.save === 'new'); });
        const n = $('save-name');
        if (n && hadFocus && !oldInput) { n.focus(); n.setSelectionRange(n.value.length, n.value.length); }
        if (n && hadFocus && document.activeElement !== n) n.focus();
        if (n) n.onkeydown = (e) => { if (e.key === 'Enter') saveFractal(!cur); };
    }

    // ─── Eigene Paletten ───
    // Ohne Anmeldung im Browser (localStorage), angemeldet im Konto:
    // Firestore fraktaloskop/{uid}/settings/palettes { palettes: JSON-Text, updatedAt }
    const MAX_MY_PALETTES = 60;
    const PAL_KEY = 'fraktaloskop_palettes';
    S.myPalettes = [];
    function sanitizePalettes(list) {
        return (Array.isArray(list) ? list : []).slice(0, MAX_MY_PALETTES).map((p, i) => {
            const stops = (Array.isArray(p && p.stops) ? p.stops : []).slice(0, MAX_STOPS)
                .filter((x) => Array.isArray(x) && /^#[0-9a-f]{6}$/i.test(x[1])).map((x) => [num(x[0], 0, 0, 1), x[1].toLowerCase()]);
            if (stops.length < 2) return null;
            return { id: typeof p.id === 'string' && /^[\w-]{1,40}$/.test(p.id) ? p.id : 'p' + i + Date.now().toString(36), name: String(p.name || '').slice(0, 40) || t('untitled'), stops };
        }).filter(Boolean);
    }
    function localPalettes() { try { return sanitizePalettes(JSON.parse(localStorage.getItem(PAL_KEY) || '[]')); } catch (_) { return []; } }
    const palDoc = () => db.collection('fraktaloskop').doc(S.user.uid).collection('settings').doc('palettes');
    const palKey = (p) => JSON.stringify(p.stops.slice().sort((a, b) => a[0] - b[0]));
    async function loadMyPalettes() {
        const local = localPalettes();
        if (!S.user || !db) { S.myPalettes = local; renderPanelIf('color'); return; }
        const uid = S.user.uid;
        try {
            const d = await palDoc().get();
            if (!S.user || S.user.uid !== uid) return;
            let list = [];
            try { list = d.exists ? sanitizePalettes(JSON.parse(d.data().palettes || '[]')) : []; } catch (_) { list = []; }
            // Paletten aus der Zeit vor der Anmeldung ins Konto übernehmen
            const have = new Set(list.map(palKey));
            const extra = local.filter((p) => !have.has(palKey(p)));
            S.myPalettes = list.concat(extra).slice(0, MAX_MY_PALETTES);
            if (extra.length) {
                await storeMyPalettes();
                try { localStorage.removeItem(PAL_KEY); } catch (_) { /* ignore */ }
            }
        } catch (_) { S.myPalettes = local; }
        renderPanelIf('color');
    }
    async function storeMyPalettes() {
        const json = JSON.stringify(S.myPalettes);
        if (S.user && db) await palDoc().set({ palettes: json, updatedAt: firebase.firestore.FieldValue.serverTimestamp() });
        else localStorage.setItem(PAL_KEY, json);
    }
    async function saveMyPalette() {
        if (S.myPalettes.length >= MAX_MY_PALETTES) { toast(t('paletteLimit', { n: MAX_MY_PALETTES })); return; }
        const stops = S.recipe.look.palette.slice().sort((a, b) => a[0] - b[0]).map((x) => x.slice());
        const p = { id: 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), name: (($('pal-name') || {}).value || '').trim().slice(0, 40) || `${t('myPalettes')} ${S.myPalettes.length + 1}`, stops };
        if (S.myPalettes.some((x) => palKey(x) === palKey(p))) { toast(t('paletteExists')); return; }
        const before = S.myPalettes;
        S.myPalettes = [p].concat(before);
        try { await storeMyPalettes(); toast(t('paletteSaved')); }
        catch (_) { S.myPalettes = before; toast(t('saveFailed')); }
        renderPanelIf('color');
    }
    async function deleteMyPalette(id) {
        const p = S.myPalettes.find((x) => x.id === id);
        if (!p || !window.confirm(t('confirmDeletePalette', { name: p.name }))) return;
        const before = S.myPalettes;
        S.myPalettes = before.filter((x) => x.id !== id);
        try { await storeMyPalettes(); toast(t('paletteDeleted')); }
        catch (_) { S.myPalettes = before; toast(t('saveFailed')); }
        renderPanelIf('color');
    }

    // ─── Admin-Paletten (nur für Admins; Firestore fraktaloskopAdmin/palettes, siehe firestore.rules) ───
    const MAX_ADMIN_PALETTES = 200;
    const adminPalDoc = () => db.collection('fraktaloskopAdmin').doc('palettes');
    function sanitizeAdminPalettes(list) {
        const seen = new Set();
        return (Array.isArray(list) ? list : []).map((p, i) => {
            const stops = (Array.isArray(p && p.stops) ? p.stops : []).slice(0, MAX_STOPS)
                .filter((x) => Array.isArray(x) && /^#[0-9a-f]{6}$/i.test(x[1])).map((x) => [num(x[0], 0, 0, 1), x[1].toLowerCase()]);
            if (stops.length < 2) return null;
            const nm = p.name && typeof p.name === 'object' ? p.name : { de: p.name, en: p.name };
            const de = String(nm.de || nm.en || '').slice(0, 40) || t('untitled');
            let id = typeof p.id === 'string' && /^[\w-]{1,40}$/.test(p.id) ? p.id : 'admin-' + i + Date.now().toString(36);
            if (seen.has(id)) id += '-' + i;
            seen.add(id);
            return { id, name: { de, en: String(nm.en || de).slice(0, 40) }, stops };
        }).filter(Boolean).slice(0, MAX_ADMIN_PALETTES);
    }
    async function loadAdminPalettes() {
        if (!db || !S.user) return;
        const uid = S.user.uid;
        try {
            const d = await adminPalDoc().get();
            if (!S.user || S.user.uid !== uid || !S.isAdmin) return;
            S.adminPalettes = d.exists ? sanitizeAdminPalettes(JSON.parse(d.data().palettes || '[]')) : [];
        } catch (_) { S.adminPalettes = []; }
    }
    async function storeAdminPalettes(next) {
        const before = S.adminPalettes;
        S.adminPalettes = next;
        try { await adminPalDoc().set({ palettes: JSON.stringify(next), updatedAt: firebase.firestore.FieldValue.serverTimestamp() }); return true; }
        catch (_) { S.adminPalettes = before; toast(t('saveFailed')); return false; }
        finally { renderPanelIf('color'); }
    }
    async function saveAdminPalette() {
        if (!S.isAdmin || S.adminPalettes.length >= MAX_ADMIN_PALETTES) return;
        const stops = S.recipe.look.palette.slice().sort((a, b) => a[0] - b[0]).map((x) => x.slice());
        if (S.adminPalettes.some((x) => palKey(x) === palKey({ stops }))) { toast(t('paletteExists')); return; }
        const name = (($('admin-pal-name') || {}).value || '').trim().slice(0, 40) || `${t('adminPalettes').split(' (')[0]} ${S.adminPalettes.length + 1}`;
        const p = { id: 'admin-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), name: { de: name, en: name }, stops };
        if (await storeAdminPalettes([p].concat(S.adminPalettes))) toast(t('paletteSaved'));
    }
    async function deleteAdminPalette(id) {
        const p = S.adminPalettes.find((x) => x.id === id);
        if (!p || !window.confirm(t('confirmDeletePalette', { name: p.name[lang] || p.name.de }))) return;
        if (await storeAdminPalettes(S.adminPalettes.filter((x) => x.id !== id))) toast(t('paletteDeleted'));
    }
    // JSON-Datei: eine Liste von Paletten oder { palettes: [...] }; doppelte Verläufe werden übersprungen
    async function importAdminPalettes(file) {
        if (!S.isAdmin) return;
        let list = [];
        try { const j = JSON.parse(await file.text()); list = sanitizeAdminPalettes(Array.isArray(j) ? j : j && j.palettes); } catch (_) { list = []; }
        if (!list.length) { toast(t('adminBadFile')); return; }
        const have = new Set(S.adminPalettes.map(palKey)), ids = new Set(S.adminPalettes.map((p) => p.id));
        const add = list.filter((p) => !have.has(palKey(p)) && (have.add(palKey(p)), true))
            .map((p) => (ids.has(p.id) ? Object.assign({}, p, { id: p.id + '-' + Date.now().toString(36) }) : p));
        const next = S.adminPalettes.concat(add).slice(0, MAX_ADMIN_PALETTES);
        const n = next.length - S.adminPalettes.length;
        if (!n) { toast(t('paletteExists')); return; }
        if (await storeAdminPalettes(next)) toast(t('adminImported', { n }));
    }
    function exportAdminPalettes() {
        const blob = new Blob([JSON.stringify(S.adminPalettes, null, 1)], { type: 'application/json' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob); a.download = 'fractaloscope-admin-palettes.json';
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    }

    // ─── Start ───
    function fullRefresh() { sendLook(); renderPanel(); requestRender(false); }
    function init() {
        layoutView();
        let r = null;
        const m = /#r=([\w-]+)/.exec(location.hash);
        if (m) r = decodeRecipe(m[1]);
        const ma = /[#&]a=([\w-]+)/.exec(location.hash);
        if (ma) {
            const raw = decodeObj(ma[1]);
            if (raw) {
                const a = sanitizeAnim(raw);
                const key = (x) => JSON.stringify(x.moments.map((m) => m.recipe), (k, v) => (typeof v === 'number' ? Math.round(v * 10000) / 10000 : v)); // wie im Link gerundet
                // Eigene Momente nur nach Rückfrage durch die aus dem Link ersetzen (nicht beim bloßen Neuladen der eigenen Seite)
                const mine = S.anim.moments.length;
                const ask = mine && (a.moments.length || a.cycles) && key(a) !== key(S.anim);
                if (!ask || window.confirm(t('linkMoments', { n: a.moments.length, m: mine }))) {
                    S.anim = a;
                    try { localStorage.setItem('fraktaloskop_anim', JSON.stringify(S.anim)); } catch (_) { /* ignore */ }
                }
            }
        }
        if (!r) { try { const last = localStorage.getItem('fraktaloskop_last'); if (last) r = sanitize(JSON.parse(last)); } catch (_) { r = null; } }
        if (r && r.frames.length) {
            S.recipe = r;
            commit();
            sendLook();
            setTab('frames');
        } else {
            S.recipe = sanitize(P.TEMPLATES[0].recipe());
            loadTemplate('eddy');
        }
        S.myPalettes = localPalettes();
        applyLang();
        $('btn-frames').classList.add('!text-neon-cyan');
        setAspect(S.aspect);
        new ResizeObserver(() => resize()).observe(stage);
        resize();
    }
    init();
})();
