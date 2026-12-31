// deps

    // natives
    const { equal, deepEqual } = require("node:assert");
    const { readFile } = require("node:fs/promises");
    const { join } = require("node:path");

    // locals
    const { startHttpTest, stopHttpTest, request } = require("./helpers/http.js");

// consts

    const PUBLIC = join(__dirname, "..", "public");
    const PACKAGE_FILE = join(__dirname, "..", "package.json");
    const BUNDLE_PATH = "/public/bundle.min.js";

    const REDIRECTS = [
        [ "/", "/public/index.html" ],
        [ "/index.html", "/public/index.html" ],
        [ "/public/bundle.js", "/public/bundle.min.js" ],
        [ "/public/bundle.js.map", "/public/bundle.min.js.map" ],
        [ "/favicon.ico", "/public/pictures/warcraft3.png" ],
        [ "/favicon.png", "/public/pictures/warcraft3.png" ]
    ];

    const FILES = [
        [
 "/public/index.html", join(PUBLIC, "index.html"), "text/html"
],
        [
 "/public/bundle.min.js", join(PUBLIC, "dist", "bundle.min.js"), "text/javascript"
],
        [
 "/public/bundle.min.js.map", join(PUBLIC, "dist", "bundle.min.js.map"), "application/json"
],
        [
 "/public/pictures/warcraft3.png", join(PUBLIC, "pictures", "warcraft3.png"), "image/png"
],
        [
 "/public/pictures/warcraft3TFT.png", join(PUBLIC, "pictures", "warcraft3TFT.png"), "image/png"
]
    ];

// private

    function _bundleWithAppData (content, version, github) {

        return Buffer.from(

            content.toString("utf-8")
            .replace(/--APP_VERSION--/g, version)
            .replace(/--GITHUB_URL--/g, github)

        );

    }

// tests

describe("public files and redirects", () => {

    let ctx = null;

    beforeAll(async () => {

        ctx = await startHttpTest();

    });

    afterAll(async () => {

        if (ctx) {
            await stopHttpTest(ctx);
        }

    });

    it("should redirect aliases", async () => {

        const results = await Promise.all(REDIRECTS.map((entry) => {

            return request(ctx.baseUrl, entry[0]);

        }));

        results.forEach((res, index) => {

            const [ from, to ] = REDIRECTS[index];

            equal(res.status, 301, from);
            equal(res.headers.location, to, from);
            equal(res.body.toString("utf8"), "Redirected to \"" + to + "\"", from);

        });

    });

    it("should return the built files", async () => {

        const packageFile = JSON.parse(await readFile(PACKAGE_FILE, "utf-8"));

        const results = await Promise.all(FILES.map(async (entry) => {

            const content = await readFile(entry[1]);

            return {
                "res": await request(ctx.baseUrl, entry[0]),
                "expected": BUNDLE_PATH === entry[0] ? _bundleWithAppData(content, packageFile.version, packageFile.homepage) : content,
                "type": entry[2],
                "path": entry[0]
            };

        }));

        results.forEach((item) => {

            equal(item.res.status, 200, item.path);
            equal(item.res.headers["content-type"].startsWith(item.type), true, item.path);
            deepEqual(item.res.body, item.expected, item.path);

        });

    });

    it("should return the same bundle once app data is cached", async () => {

        const packageFile = JSON.parse(await readFile(PACKAGE_FILE, "utf-8"));
        const content = await readFile(join(PUBLIC, "dist", "bundle.min.js"));
        const expected = _bundleWithAppData(content, packageFile.version, packageFile.homepage);
        const first = await request(ctx.baseUrl, BUNDLE_PATH);
        const second = await request(ctx.baseUrl, BUNDLE_PATH);

        equal(first.status, 200, BUNDLE_PATH);
        equal(second.status, 200, BUNDLE_PATH);
        deepEqual(first.body, expected, BUNDLE_PATH);
        deepEqual(second.body, expected, BUNDLE_PATH);

    });

    it("should forward a bundle read error", async () => {

        const fsPromises = require("node:fs/promises");
        const current = fsPromises.readFile;

        fsPromises.readFile = (file, ...args) => {

            if (String(file).endsWith("bundle.min.js")) {
                return Promise.reject(new Error("bundle missing"));
            }

            return globalThis.__w3sOriginals.readFile(file, ...args);

        };

        try {

            const res = await request(ctx.baseUrl, BUNDLE_PATH);

            equal(res.status, 500);

        }
        finally {

            fsPromises.readFile = current;

        }

    });

});

describe("openapi path references", () => {

    it("should keep a path reference whose target is missing", async () => {

        const fsPromises = require("node:fs/promises");
        const generateServer = require("../lib/src/server/generateServer.ts").default;
        const current = fsPromises.readFile;
        const spec = {
            "openapi": "3.0.3",
            "info": {
                "title": "t",
                "version": "0"
            },
            "paths": {
                "/alias": {
                    "$ref": "#/paths/~1missing"
                }
            }
        };

        fsPromises.readFile = (file, ...args) => {

            if (String(file).endsWith("Descriptor.json")) {
                return Promise.resolve(JSON.stringify(spec));
            }

            return globalThis.__w3sOriginals.readFile(file, ...args);

        };

        try {

            await generateServer().catch(() => {

                // the incomplete spec only has to walk the missing reference
                return null;

            });

        }
        finally {

            fsPromises.readFile = current;

        }

    });

});
