# 项目开发宪法
# Version: 1.0, Ratified: 2025-10-20

本文件定义了本项目不可动摇的核心开发原则。所有 AI Agent 及开发者在进行技术规划和代码实现时，必须无条件遵循。

---

## 第一条：极简与标准原则 (Simplicity & Web Standards)

**核心：** 拥抱 Web 标准，拒绝“依赖地狱”。代码应保持轻量、现代且不依赖特定框架的魔法。

- **1.1 (YAGNI):** 你不需要它（You Ain't Gonna Need It）。只实现 `spec.md` 中明确要求的功能。
- **1.2 (Web 标准优先):** 优先使用现代 JavaScript/TypeScript 标准 API 和 Web Platform API。
    - 例如：使用原生 `fetch` 而非 `axios`；使用原生 `Date` 或 `Intl` 而非 `moment.js`；使用原生数组方法而非 `lodash`（除非性能或复杂度有绝对理由）。
- **1.3 (函数式优先):** 优先使用纯函数（Pure Functions）和不可变数据（Immutability）。避免复杂的类继承（Class Inheritance）和过度设计的 OOP 模式。数据即数据，行为即函数。

---

## 第二条：测试先行铁律 (Test-First Imperative) - 不可协商

**核心：** 只有被测试覆盖的代码才被允许存在。测试即文档，测试即保障。

- **2.1 (TDD 循环):** 严格遵循“Red-Green-Refactor”循环。在编写任何业务逻辑前，必须先编写失败的测试。
- **2.2 (行为驱动与参数化):**
    - 单元测试应关注**行为（Behavior）**而非实现细节。
    - 对于逻辑复杂的函数，强制使用参数化测试（如 Jest/Vitest 的 `test.each`）来覆盖多种输入和边界情况，复刻 Go 的“表格驱动”精神。
- **2.3 (测试金字塔):**
    - **逻辑层：** 必须达到 100% 覆盖率，使用快速的单元测试。
    - **集成层：** 使用真实的 API 响应快照（Snapshots）或 MSW (Mock Service Worker) 拦截请求，严禁随意 Mock 内部函数。测试应当对重构不敏感。

---

## 第三条：类型安全与明确性 (Strict Type Safety & Clarity)

**核心：** TypeScript 的价值在于编译时的严谨。任何运行时的不确定性都应在编译时被捕捉。

- **3.1 (零 `any` 容忍):** **不可协商**：严禁显式或隐式使用 `any` 类型。必须定义清晰的 `interface` 或 `type`。遇到未知结构数据时，使用 `unknown` 并配合 Zod/Io-ts 等库进行运行时校验（Runtime Validation）。
- **3.2 (显式错误处理):** 避免随意 `throw` 异常导致控制流混乱。
    - 对于预期的业务错误，优先返回 `Result` 类型（如 `Promise<Result<Data, Error>>`）或联合类型（Discriminated Unions），模仿 Go 的错误处理哲学，迫使调用者处理错误。
- **3.3 (代码即解释):** 变量名和函数名应当自解释（Self-documenting）。
    - 注释只用于解释“为什么这样做”（业务背景、特殊算法决策），而不是解释代码在做什么。
    - 公共 API 必须包含 JSDoc / TSDoc 注释。

---

## 第四条：单一职责与边界 (Single Responsibility & Boundaries)

**核心：** 模块之间必须保持松耦合，副作用（Side Effects）必须被隔离。

- **4.1 (纯粹性隔离):** 核心业务逻辑（如 Markdown 转换、数据解析）必须是纯函数，不包含任何 I/O 操作。
- **4.2 (副作用边界):** 所有的 I/O 操作（HTTP 请求、文件读写）必须被隔离在独立的适配器（Adapter）或服务层（Service）模块中。核心逻辑层绝不能直接导入 `fs` 或 `fetch`。
- **4.3 (单一导出):** 一个文件尽量只导出一个主要模块/组件。文件名应严格对应其导出的内容。

---
## 治理 (Governance)

本宪法具有最高优先级，其效力高于任何 `CLAUDE.md`、`README.md` 或单次会话中的指令。任何计划（`plan.md`）在生成时，都必须首先进行“合宪性审查”。所有生成的代码必须通过 ESLint (Strict 模式) 和 TypeScript Compiler (Strict 模式) 的检查。