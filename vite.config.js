import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';

// Gallery: exposes the image files in public/gallery as `import photos from 'virtual:gallery'`
// (an array of URLs, newest file first). The dev server watches the folder and reloads the
// page when a photo is added or removed; `npm run build` picks up whatever is there.
function gallery() {
    const id = 'virtual:gallery';
    const resolved = '\0' + id;
    const dir = path.resolve('public/gallery');
    const isImage = f => /\.(jpe?g|png|webp|avif|gif)$/i.test(f);

    const list = () => {
        if (!fs.existsSync(dir)) return [];
        return fs
            .readdirSync(dir)
            .filter(isImage)
            .map(f => ({ f, t: fs.statSync(path.join(dir, f)).mtimeMs }))
            .sort((a, b) => b.t - a.t || a.f.localeCompare(b.f))
            .map(({ f }) => `/gallery/${encodeURIComponent(f)}`);
    };

    return {
        name: 'mineswell-gallery',
        resolveId: source => (source === id ? resolved : null),
        load: moduleId =>
            moduleId === resolved ? `export default ${JSON.stringify(list())};` : null,
        configureServer(server) {
            server.watcher.add(dir);
            const onChange = file => {
                if (path.dirname(path.resolve(file)) !== dir || !isImage(file)) return;
                const mod = server.moduleGraph.getModuleById(resolved);
                if (mod) server.moduleGraph.invalidateModule(mod);
                server.ws.send({ type: 'full-reload' });
            };
            server.watcher.on('add', onChange);
            server.watcher.on('unlink', onChange);
        },
    };
}

export default defineConfig({ plugins: [react(), gallery()] });
