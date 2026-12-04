# warcraft3sounds
An api for warcraft 3 french sounds.

Local / AWS deploy (Docker, nginx, blue/green, TLS): see **[DOC.md](./DOC.md)**.

[![Lines of Code](https://sonarcloud.io/api/project_badges/measure?project=Psychopoulet_warcraft3sounds&metric=ncloc)](https://sonarcloud.io/summary/new_code?id=Psychopoulet_warcraft3sounds)
[![Issues](https://img.shields.io/github/issues/Psychopoulet/warcraft3sounds.svg)](https://github.com/Psychopoulet/warcraft3sounds/issues)
[![Pull requests](https://img.shields.io/github/issues-pr/Psychopoulet/warcraft3sounds.svg)](https://github.com/Psychopoulet/warcraft3sounds/pulls)

[![Reliability Rating](https://sonarcloud.io/api/project_badges/measure?project=Psychopoulet_warcraft3sounds&metric=reliability_rating)](https://sonarcloud.io/summary/new_code?id=Psychopoulet_warcraft3sounds)
[![Security Rating](https://sonarcloud.io/api/project_badges/measure?project=Psychopoulet_warcraft3sounds&metric=security_rating)](https://sonarcloud.io/summary/new_code?id=Psychopoulet_warcraft3sounds)
[![Maintainability Rating](https://sonarcloud.io/api/project_badges/measure?project=Psychopoulet_warcraft3sounds&metric=sqale_rating)](https://sonarcloud.io/summary/new_code?id=Psychopoulet_warcraft3sounds)
[![Vulnerabilities](https://sonarcloud.io/api/project_badges/measure?project=Psychopoulet_warcraft3sounds&metric=vulnerabilities)](https://sonarcloud.io/summary/new_code?id=Psychopoulet_warcraft3sounds)
[![Bugs](https://sonarcloud.io/api/project_badges/measure?project=Psychopoulet_warcraft3sounds&metric=bugs)](https://sonarcloud.io/summary/new_code?id=Psychopoulet_warcraft3sounds)

[![Known Vulnerabilities](https://snyk.io/test/github/Psychopoulet/warcraft3sounds/badge.svg)](https://snyk.io/test/github/Psychopoulet/warcraft3sounds)

## Website

If you don't want to install it locally, you can use it here :
https://warcraft3sounds.fr/public/index.html

## Equivalent

You can also find theses sounds here :
https://wowwiki.fandom.com/fr/wiki/R%C3%A9pliques_de_Warcraft_III

But you cannot use them as an API

## Download

### NodeJS

- Debian based on (ubuntu, etc...) :

```bash
$ sudo apt-get install nodejs
```

- Others :

Download it [here](https://nodejs.org/en/)

### Git

- Debian based on (ubuntu, etc...) :

```bash
$ sudo apt-get install git-all
```

- Others :

Download it [here](https://git-scm.com/downloads)

### WarcraftSounds

Go to your targeted folder (like "/etc/" or "C:\Users\[user]\Documents") and execute

```bash
$ git clone https://github.com/Psychopoulet/warcraft3sounds --recursive
```

### Dependencies

In the "warcraft3sounds" downloaded folder, execute

```bash
$ bun install --production
```

> The @libsql/client package ships prebuilt binaries for the common platforms, so no compilation should be needed.

## Extract sounds

You have a lot of documentation to extract Warcraft 3's sounds on the web.

[Check here](https://www.google.fr/search?q=extract+warcraft3+sounds) to see that.

Once you have the sounds, put it all in the same folder, here "warcraft3sounds/lib/public/sounds"

## Run

### Default configuration

In the "warcraft3sounds" folder, execute

```bash
$ bun run start
```

Check the default basic interface http://localhost:8000

### With specific port

In the "warcraft3sounds" folder, execute

```bash
$ bun run start -- [--port <port>]
```

Check the basic interface on http://localhost[:port]

> HTTPS is not handled by the Node application: TLS is terminated by nginx in the Docker deploy (see [DOC.md](./DOC.md)).

### Docker deploy (local CD)

Build the image, start nginx + one app color, and serve HTTPS on port 8443 (self-signed cert). Details and flowcharts: **[DOC.md](./DOC.md)**.

```bash
$ bun run docker-local-start
```

```bash
$ curl -kfsS https://127.0.0.1:8443/health
```

```bash
$ bun run docker-local-stop
```

### Thanks

- Special thanks to https://wowwiki.fandom.com/ for a lot of specific sentences (in an in-game language)
- Thanks for https://classic.battle.net for the pictures used in the front interface
