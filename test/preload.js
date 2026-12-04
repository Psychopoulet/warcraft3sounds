// deps

    // natives
    const fsPromises = require("node:fs/promises");
    const os = require("node:os");

    // externals
    const { afterAll, beforeAll } = require("bun:test");

// private

    function _delegate (namespace, name) {

        const original = namespace[name];
        let current = original;

        function wrapped (...args) {

            return current(...args);

        }

        Object.defineProperty(namespace, name, {
            "configurable": true,
            "enumerable": true,
            "get": () => {

                return wrapped;

            },
            "set": (value) => {

                current = value === wrapped ? original : value;

            }
        });

    }

// module

globalThis.__w3sOriginals = {
    "readFile": fsPromises.readFile
};

_delegate(os, "homedir");
_delegate(fsPromises, "readFile");

if ("undefined" === typeof globalThis.before) {

    globalThis.before = beforeAll;

}

if ("undefined" === typeof globalThis.after) {

    globalThis.after = afterAll;

}
