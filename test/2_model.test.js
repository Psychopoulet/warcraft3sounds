// deps

    // natives
    const { equal, deepEqual, ok, rejects } = require("node:assert");
    const { join } = require("node:path");
    const { mkdtemp, rm, writeFile } = require("node:fs/promises");
    const { tmpdir } = require("node:os");

    // locals
    const { getTableConfig } = require("drizzle-orm/sqlite-core");

    const { "default": checkDatabaseFile } = require("../lib/src/db/checkDatabaseFile.ts");
    const schema = require("../lib/src/db/schema.ts");
    const { setSoundsDirectory } = require("../lib/src/tools/getSoundsDirectory.ts");
    const { createTestModel, createCatalogModel, SOUNDS_DIR } = require("./helpers/model.js");

// consts

    const HUMAN_ICON = "https://classic.battle.net/war3/images/human/humanseal.gif";
    const PEASANT_ICON = "https://classic.battle.net/war3/images/human/units/portraits/peasant.gif";

    const EXPECTED_RACE_LIST = [
        {
            "code": "humans",
            "name": "Humains",
            "icon": HUMAN_ICON,
            "url": "/api/races/humans"
        }
    ];

    const EXPECTED_RACE = {
        "code": "humans",
        "name": "Humains",
        "url": "/api/races/humans",
        "icon": HUMAN_ICON,
        "characters": [
            {
                "code": "peasant",
                "name": "Paysan",
                "url": "/api/races/humans/characters/peasant",
                "icon": PEASANT_ICON,
                "hero": false,
                "tft": false
            }
        ],
        "musics": [
            {
                "code": "theme1",
                "name": "Thème 1",
                "file": "theme.mp3",
                "exists": true,
                "url": "/public/sounds/theme.mp3"
            }
        ],
        "warnings": [
            {
                "code": "townattack",
                "name": "Notre ville est assiégée",
                "file": "warning.wav",
                "exists": false,
                "url": "/public/sounds/warning.wav"
            }
        ]
    };

    const EXPECTED_CHARACTER = {
        "code": "peasant",
        "name": "Paysan",
        "url": "/api/races/humans/characters/peasant",
        "icon": PEASANT_ICON,
        "hero": false,
        "tft": false,
        "actions": [
            {
                "code": "ready1",
                "name": "Prêt !",
                "file": "ready.wav",
                "exists": true,
                "url": "/public/sounds/ready.wav",
                "type": {
                    "code": "ready",
                    "name": "Prêt !"
                }
            }
        ]
    };

// tests

describe("model", () => {

    describe("init / release", () => {

        it("should init with the minimal seed", async () => {

            const model = createTestModel();

            await model.init();

            deepEqual(await model.getRaces(), EXPECTED_RACE_LIST);

            await model.release();

        });

        it("should seed the whole catalog with Drizzle by default", async () => {

            const model = createCatalogModel();

            await model.init();

            deepEqual((await model.getRaces()).map((race) => {
                return race.code;
            }), [
                "humans", "nightelfs", "orcs", "undeads", "neutrals"
            ]);

            const humans = await model.getRace("humans");

            equal(humans.musics.length, 5);
            ok(0 < humans.characters.length);
            ok(0 < humans.warnings.length);

            const peasant = await model.getCharacter("humans", humans.characters[0].code, true);

            ok(0 < peasant.actions.length);

            await model.release();

        });

        it("should not re-seed on a second init", async () => {

            const model = createTestModel();

            await model.init();
            await model.init();

            equal((await model.getRaces()).length, 1);

            await model.release();

        });

        it("should reject queries after release", async () => {

            const model = createTestModel();

            await model.init();
            await model.release();

            await rejects(() => {
                return model.getRaces();
            });

        });

        it("should reject init with an invalid database file", async () => {

            const invalids = [
 "", "   ", ":memory:", "file:test.sqlite", tmpdir()
];

            for (const invalid of invalids) {

                const model = createTestModel(invalid);

                // eslint-disable-next-line no-await-in-loop
                await rejects(() => {
                    return model.init();
                }, /database-file/u);

                // eslint-disable-next-line no-await-in-loop
                await rejects(() => {
                    return model.getRaces();
                });

            }

        });

        it("should persist data in a file across release", async () => {

            const dir = await mkdtemp(join(tmpdir(), "warcraft3sounds-"));
            const storage = join(dir, "test.sqlite");

            const first = createTestModel(storage);
            await first.init();
            equal((await first.getRaces()).length, 1);
            await first.release();

            const second = createTestModel(storage);
            await second.init();
            deepEqual(await second.getRaces(), EXPECTED_RACE_LIST);
            await second.release();

            // libsql only frees the file handle on garbage collection, so Windows can still lock the file here
            await rm(dir, {
                "recursive": true,
                "force": true
            }).catch(() => {
                return Promise.resolve();
            });

        });

    });

    describe("getRaces / getRace / getCharacter", () => {

        let model = null;

        beforeAll(async () => {

            setSoundsDirectory(SOUNDS_DIR);
            model = createTestModel();
            await model.init();

        });

        afterAll(async () => {

            setSoundsDirectory(null);

            if (model) {
                await model.release();
            }

        });

        it("should list races", async () => {

            deepEqual(await model.getRaces(), EXPECTED_RACE_LIST);

        });

        it("should get one race", async () => {

            deepEqual(await model.getRace("humans"), EXPECTED_RACE);

        });

        it("should return null for an unknown race", async () => {

            equal(await model.getRace("orcs"), null);

        });

        it("should get one character", async () => {

            deepEqual(await model.getCharacter("humans", "peasant"), EXPECTED_CHARACTER);

        });

        it("should return null for an unknown character", async () => {

            equal(await model.getCharacter("humans", "paladin"), null);

        });

        it("should return null for a character on an unknown race", async () => {

            equal(await model.getCharacter("orcs", "peasant"), null);

        });

        it("should mark every file missing when the sounds directory is absent", async () => {

            setSoundsDirectory(join(SOUNDS_DIR, "missing"));

            try {

                const race = await model.getRace("humans");
                const character = await model.getCharacter("humans", "peasant");

                equal(race.musics[0].exists, false);
                equal(race.warnings[0].exists, false);
                equal(character.actions[0].exists, false);

            }
            finally {

                setSoundsDirectory(SOUNDS_DIR);

            }

        });

    });

});

describe("release and database file", () => {

    it("should resolve release before init", async () => {

        const model = createTestModel();

        await model.release();

    });

    it("should reject a stat error that is not a missing file", async () => {

        const dir = await mkdtemp(join(tmpdir(), "warcraft3sounds-"));
        const parent = join(dir, "not-a-directory");

        await writeFile(parent, "x");

        // a file parent is ENOTDIR on Linux and ENOENT on Windows : the null byte is refused on both
        await rejects(() => {

            return checkDatabaseFile(join(parent, "db.sqlite\u0000"));

        }, (err) => {

            return "ENOENT" !== err.code && false === err.message.includes("database-file");

        });

        await rm(dir, {
            "recursive": true,
            "force": true
        });

    });

});

describe("schema foreign keys", () => {

    function _names (table) {

        return getTableConfig(table).foreignKeys.map((key) => {

            return key.getName();

        });

    }

    it("should name each foreign key from the referenced column", () => {

        deepEqual(_names(schema.musics), [ "musics_k_race_races_id_fk" ]);
        deepEqual(_names(schema.warnings), [ "warnings_k_race_races_id_fk" ]);
        deepEqual(_names(schema.characters), [ "characters_k_race_races_id_fk" ]);
        deepEqual(_names(schema.actions), [
            "actions_k_character_characters_id_fk",
            "actions_k_action_type_actions_types_id_fk"
        ]);

    });

});
