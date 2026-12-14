# Workspace dependency audit snapshot

Run on 2026-12-07 against the frozen workspace lockfile. The production-only audit reported zero advisories. The full audit reported 18 high, 26 moderate, and 7 low findings in the development dependency graph.

Each row shows one reported dependency path and the registry’s patched range. The first path segment names the owning workspace. These findings are open. A version upgrade still needs to satisfy the owning tool’s constraints and pass CI.

| Severity | Package | Representative path | Patched range | Advisory |
| --- | --- | --- | --- | --- |
| high | `@modelcontextprotocol/sdk` | `apps__web>shadcn>@modelcontextprotocol/sdk` | >=1.32.0 | [GHSA-22jm-h49p-29qw](https://github.com/advisories/GHSA-22jm-h49p-29qw) |
| high | `@modelcontextprotocol/sdk` | `apps__web>shadcn>@modelcontextprotocol/sdk` | >=1.32.0 | [GHSA-46jr-4wx8-v453](https://github.com/advisories/GHSA-46jr-4wx8-v453) |
| high | `@modelcontextprotocol/sdk` | `apps__web>shadcn>@modelcontextprotocol/sdk` | >=1.31.0 | [GHSA-6qxp-vccf-f47h](https://github.com/advisories/GHSA-6qxp-vccf-f47h) |
| high | `brace-expansion` | `apps__backend>@nestjs/cli>minimatch>brace-expansion` | >=5.0.11 | [GHSA-qhr7-859c-m2p7](https://github.com/advisories/GHSA-qhr7-859c-m2p7) |
| high | `brace-expansion` | `apps__backend>@nestjs/cli>minimatch>brace-expansion` | >=5.0.10 | [GHSA-6j4f-fj2g-mc7p](https://github.com/advisories/GHSA-6j4f-fj2g-mc7p) |
| high | `flatted` | `apps__web>eslint>file-entry-cache>flat-cache>flatted` | >=3.4.0 | [GHSA-25h7-pfq9-p65f](https://github.com/advisories/GHSA-25h7-pfq9-p65f) |
| high | `flatted` | `apps__web>eslint>file-entry-cache>flat-cache>flatted` | >=3.4.2 | [GHSA-rf6f-7fwh-wjgh](https://github.com/advisories/GHSA-rf6f-7fwh-wjgh) |
| high | `picomatch` | `apps__web>eslint-config-next>@next/eslint-plugin-next>fast-glob>micromatch>picomatch` | >=2.3.2 | [GHSA-c2c7-rcm5-vvqj](https://github.com/advisories/GHSA-c2c7-rcm5-vvqj) |
| high | `systeminformation` | `apps__web>shadcn>@dotenvx/dotenvx>systeminformation` | >=5.33.16 | [GHSA-3f7j-7jwc-fxfj](https://github.com/advisories/GHSA-3f7j-7jwc-fxfj) |
| high | `tmp` | `apps__backend>@nestjs/mau>inquirer>external-editor>tmp` | >=0.2.6 | [GHSA-ph9p-34f9-6g65](https://github.com/advisories/GHSA-ph9p-34f9-6g65) |
| high | `undici` | `apps__backend>@nestjs/mau>undici` | >=6.24.0 | [GHSA-f269-vfmq-vjvj](https://github.com/advisories/GHSA-f269-vfmq-vjvj) |
| high | `undici` | `apps__backend>@nestjs/mau>undici` | >=6.24.0 | [GHSA-vrm6-8vpv-qv8q](https://github.com/advisories/GHSA-vrm6-8vpv-qv8q) |
| high | `undici` | `apps__backend>@nestjs/mau>undici` | >=6.24.0 | [GHSA-v9p9-hfj2-hcw8](https://github.com/advisories/GHSA-v9p9-hfj2-hcw8) |
| high | `undici` | `apps__backend>@nestjs/mau>undici` | >=6.28.1 | [GHSA-rfgv-xxqx-mfg5](https://github.com/advisories/GHSA-rfgv-xxqx-mfg5) |
| high | `undici` | `apps__backend>@nestjs/mau>undici` | >=6.29.1 | [GHSA-2m5v-pch6-74hx](https://github.com/advisories/GHSA-2m5v-pch6-74hx) |
| high | `undici` | `apps__backend>@nestjs/mau>undici` | >=6.29.1 | [GHSA-qrxm-fqhp-jwvm](https://github.com/advisories/GHSA-qrxm-fqhp-jwvm) |
| high | `undici` | `apps__backend>@nestjs/mau>undici` | >=6.27.0 | [GHSA-vxpw-j846-p89q](https://github.com/advisories/GHSA-vxpw-j846-p89q) |
| high | `zod` | `apps__web>shadcn>@modelcontextprotocol/sdk>zod` | >=4.6.6 | [GHSA-mrhx-c7xc-m3w5](https://github.com/advisories/GHSA-mrhx-c7xc-m3w5) |
| moderate | `@hono/node-server` | `apps__web>shadcn>@modelcontextprotocol/sdk>@hono/node-server` | >=2.1.3 | [GHSA-rmxm-3fg6-px4f](https://github.com/advisories/GHSA-rmxm-3fg6-px4f) |
| moderate | `@hono/node-server` | `apps__web>shadcn>@modelcontextprotocol/sdk>@hono/node-server` | >=2.1.6 | [GHSA-jpvv-r467-5p4w](https://github.com/advisories/GHSA-jpvv-r467-5p4w) |
| moderate | `@hono/node-server` | `apps__web>shadcn>@modelcontextprotocol/sdk>@hono/node-server` | >=2.1.6 | [GHSA-qv5m-9pm6-hqp3](https://github.com/advisories/GHSA-qv5m-9pm6-hqp3) |
| moderate | `@humanfs/node` | `apps__web>eslint>@humanfs/node` | >=0.16.8 | [GHSA-p498-v437-472g](https://github.com/advisories/GHSA-p498-v437-472g) |
| moderate | `@modelcontextprotocol/sdk` | `apps__web>shadcn>@modelcontextprotocol/sdk` | >=1.32.0 | [GHSA-rvq5-wwqv-78pq](https://github.com/advisories/GHSA-rvq5-wwqv-78pq) |
| moderate | `@modelcontextprotocol/sdk` | `apps__web>shadcn>@modelcontextprotocol/sdk` | >=1.32.0 | [GHSA-6prh-2h8m-c8cw](https://github.com/advisories/GHSA-6prh-2h8m-c8cw) |
| moderate | `brace-expansion` | `apps__backend>@nestjs/cli>minimatch>brace-expansion` | >=5.0.12 | [GHSA-q2hr-2g5m-vwhr](https://github.com/advisories/GHSA-q2hr-2g5m-vwhr) |
| moderate | `hono` | `apps__web>shadcn>@modelcontextprotocol/sdk>@hono/node-server>hono` | >=4.13.11 | [GHSA-5r4p-p66f-jhc7](https://github.com/advisories/GHSA-5r4p-p66f-jhc7) |
| moderate | `hono` | `apps__web>shadcn>@modelcontextprotocol/sdk>@hono/node-server>hono` | >=4.13.16 | [GHSA-4m76-xfj5-7975](https://github.com/advisories/GHSA-4m76-xfj5-7975) |
| moderate | `hono` | `apps__web>shadcn>@modelcontextprotocol/sdk>@hono/node-server>hono` | >=4.13.16 | [GHSA-h7mg-cq63-vhpq](https://github.com/advisories/GHSA-h7mg-cq63-vhpq) |
| moderate | `hono` | `apps__web>shadcn>@modelcontextprotocol/sdk>@hono/node-server>hono` | >=4.13.16 | [GHSA-46wx-v44x-9hh2](https://github.com/advisories/GHSA-46wx-v44x-9hh2) |
| moderate | `hono` | `apps__web>shadcn>@modelcontextprotocol/sdk>@hono/node-server>hono` | >=4.13.16 | [GHSA-4h7h-rv7c-7m2v](https://github.com/advisories/GHSA-4h7h-rv7c-7m2v) |
| moderate | `ip-address` | `apps__web>shadcn>@modelcontextprotocol/sdk>express-rate-limit>ip-address` | >=10.7.4 | [GHSA-rxp7-6hxx-x8q5](https://github.com/advisories/GHSA-rxp7-6hxx-x8q5) |
| moderate | `minimatch` | `apps__backend>@nestjs/cli>minimatch` | >=11.0.1 | [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249) |
| moderate | `minimatch` | `apps__backend>@nestjs/cli>minimatch` | >=11.0.8 | [GHSA-c859-jr93-m5j4](https://github.com/advisories/GHSA-c859-jr93-m5j4) |
| moderate | `picomatch` | `apps__web>eslint-config-next>@next/eslint-plugin-next>fast-glob>micromatch>picomatch` | >=2.3.2 | [GHSA-3v7f-55p6-f55p](https://github.com/advisories/GHSA-3v7f-55p6-f55p) |
| moderate | `undici` | `apps__backend>@nestjs/mau>undici` | >=6.21.1 | [GHSA-c76h-2ccp-4975](https://github.com/advisories/GHSA-c76h-2ccp-4975) |
| moderate | `undici` | `apps__backend>@nestjs/mau>undici` | >=6.23.0 | [GHSA-g9mf-h72j-4rw9](https://github.com/advisories/GHSA-g9mf-h72j-4rw9) |
| moderate | `undici` | `apps__backend>@nestjs/mau>undici` | >=6.24.0 | [GHSA-2mjp-6q6p-2qxm](https://github.com/advisories/GHSA-2mjp-6q6p-2qxm) |
| moderate | `undici` | `apps__backend>@nestjs/mau>undici` | >=6.24.0 | [GHSA-4992-7rv2-5pvq](https://github.com/advisories/GHSA-4992-7rv2-5pvq) |
| moderate | `undici` | `apps__backend>@nestjs/mau>undici` | >=6.27.0 | [GHSA-p88m-4jfj-68fv](https://github.com/advisories/GHSA-p88m-4jfj-68fv) |
| moderate | `undici` | `apps__backend>@nestjs/mau>undici` | >=6.28.0 | [GHSA-8xcm-r25x-g524](https://github.com/advisories/GHSA-8xcm-r25x-g524) |
| moderate | `undici` | `apps__backend>@nestjs/mau>undici` | >=6.28.0 | [GHSA-m8rv-5g2x-5cg5](https://github.com/advisories/GHSA-m8rv-5g2x-5cg5) |
| moderate | `undici` | `apps__backend>@nestjs/mau>undici` | >=6.28.0 | [GHSA-v3r7-h72x-cjcm](https://github.com/advisories/GHSA-v3r7-h72x-cjcm) |
| moderate | `undici` | `apps__backend>@nestjs/mau>undici` | >=6.29.1 | [GHSA-4qv8-2p9j-2685](https://github.com/advisories/GHSA-4qv8-2p9j-2685) |
| moderate | `undici` | `apps__backend>@nestjs/mau>undici` | >=6.29.1 | [GHSA-9fm3-97px-rjf6](https://github.com/advisories/GHSA-9fm3-97px-rjf6) |
| low | `hono` | `apps__web>shadcn>@modelcontextprotocol/sdk>@hono/node-server>hono` | >=4.13.16 | [GHSA-3gg2-335m-rxc6](https://github.com/advisories/GHSA-3gg2-335m-rxc6) |
| low | `systeminformation` | `apps__web>shadcn>@dotenvx/dotenvx>systeminformation` | >=5.33.14 | [GHSA-4vjg-vx72-qq4g](https://github.com/advisories/GHSA-4vjg-vx72-qq4g) |
| low | `tmp` | `apps__backend>@nestjs/mau>inquirer>external-editor>tmp` | >=0.2.4 | [GHSA-52f5-9888-hmc6](https://github.com/advisories/GHSA-52f5-9888-hmc6) |
| low | `undici` | `apps__backend>@nestjs/mau>undici` | >=6.21.2 | [GHSA-cxrh-j4jr-qwg3](https://github.com/advisories/GHSA-cxrh-j4jr-qwg3) |
| low | `undici` | `apps__backend>@nestjs/mau>undici` | >=6.27.0 | [GHSA-g8m3-5g58-fq7m](https://github.com/advisories/GHSA-g8m3-5g58-fq7m) |
| low | `undici` | `apps__backend>@nestjs/mau>undici` | >=6.27.0 | [GHSA-35p6-xmwp-9g52](https://github.com/advisories/GHSA-35p6-xmwp-9g52) |
| low | `undici` | `apps__backend>@nestjs/mau>undici` | >=6.28.1 | [GHSA-r53p-7pc4-xj5r](https://github.com/advisories/GHSA-r53p-7pc4-xj5r) |
