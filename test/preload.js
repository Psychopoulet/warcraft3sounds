// deps

    // natives
    const fsPromises = require("node:fs/promises");
    const os = require("node:os");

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
