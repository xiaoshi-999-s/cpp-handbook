// 第4章 流程控制结构 / 第5章 数组
(function () {
  const { registerChapter, S, L, T } = window.CPP_BOOK;

  // ==================== 第4章 流程控制结构 ====================
  registerChapter({
    id: 'ch4',
    title: '第4章 流程控制结构',
    desc: '结构化程序设计的三种基本结构：顺序、选择（if / switch）与循环（while / for / do-while）。',
    sections: [
      S('s4-1', '4.1', '项目引入——猜数字游戏', [
        T('t4-1-1', '4.1.1', '猜数字游戏中的结构化程序设计应用',
          '通过“随机生成答案 → 反复猜数 → 提示偏大/偏小 → 猜中结束”完整串联顺序、分支与循环。',
          [
            '结构化程序设计的核心思想是 ==自顶向下、逐步求精、模块化分解==，避免用混乱的 `goto` 满天飞。',
            '猜数字游戏先由计算机生成目标数，再循环读入玩家猜测并根据大小给出分支提示，直到猜中退出。'
          ],
          {
            title: 'guess_intro.cpp（猜数字核心逻辑骨架）',
            code: String.raw`#include <iostream>
int main() {
    int target = 42, guesses[] = {25, 60, 42};
    for (int g : guesses) {
        if (g < target)      std::cout << g << " 偏小\n";
        else if (g > target) std::cout << g << " 偏大\n";
        else { std::cout << g << " 猜对了！\n"; break; }
    }
    return 0;
}`,
            output: `25 偏小
60 偏大
42 猜对了！`
          },
          [
            ['设计原则', '单入口单出口', '每个控制结构块只有==一个入口和一个出口==，大幅降低代码阅读和排错难度。']
          ],
          [
            { q: '结构化程序设计提倡的设计方法是？', opts: ['大量使用 `goto` 跳转', '自顶向下、逐步求精', '把所有代码写在一行', '拒绝使用循环'], ans: 1, exp: '结构化程序设计通过自顶向下分解和三种基本控制结构构建清晰逻辑。' },
            { q: '猜数字游戏中“一直猜直到猜中为止”主要依赖哪种结构？', opts: ['顺序结构', '循环结构', '预处理结构', '声明结构'], ans: 1, exp: '重复执行同一轮输入与判断逻辑依赖循环结构。' }
          ]
        ),
        T('t4-1-2', '4.1.2', '猜数字游戏中的三种基本结构',
          '任何复杂算法都只需用「顺序、选择、循环」三种基本结构组合表达。',
          [
            '① ==顺序结构==：语句自上而下依次逐条执行，最基本结构。',
            '② ==选择（分支）结构==：根据条件真假决定走哪一条路径（`if` / `switch`）。',
            '③ ==循环结构==：在条件满足时重复执行同一段代码块（`while` / `for` / `do-while`）。'
          ],
          {
            title: 'three_structures.cpp（三大结构组合示例）',
            code: String.raw`#include <iostream>
int main() {
    int sum = 0;                 // 顺序
    for (int i = 1; i <= 5; ++i) // 循环
        if (i % 2 != 0)          // 选择
            sum += i;
    std::cout << "1~5 奇数和 = " << sum << "\n";
    return 0;
}`,
            output: `1~5 奇数和 = 9`
          },
          [
            ['理论结论', 'Böhm–Jacopini 定理', '数学上已证明：仅靠==顺序、选择、循环==三种结构就能写出任意可计算程序，无需 `goto`。']
          ],
          [
            { q: '结构化程序设计的三种基本控制结构是？', opts: ['顺序、选择、循环', '输入、计算、输出', '函数、数组、指针', '编译、汇编、链接'], ans: 0, exp: '顺序、选择（分支）、循环是结构化程序设计的三大基石。' },
            { q: '下列不属于选择结构语句的是？', opts: ['`if`', '`if-else`', '`switch`', '`while`'], ans: 3, exp: '`while` 属于循环结构语句。' }
          ]
        ),
        T('t4-1-3', '4.1.3', '结构化程序设计的基本语句',
          '认识表达式语句、复合语句（语句块）和空语句，避开分号误写陷阱。',
          [
            '==复合语句（代码块）==：用 `{ ... }` 括起的多条语句在语法上等价于 ==一条语句==，右花括号 `}` 后不加分号。',
            '==空语句==：只有一个孤零零的分号 `;`，什么也不做；误加在 `if (...);` 或 `for (...);` 后会造成逻辑失效！'
          ],
          {
            title: 'statements.cpp（复合语句块作用域演示）',
            code: String.raw`#include <iostream>
int main() {
    int x = 10;
    { // 复合语句形成独立局部块作用域
        int tmp = x * 2;
        std::cout << "块内 tmp = " << tmp << "\n";
    }
    return 0;
}`,
            output: `块内 tmp = 20`
          },
          [
            ['极易误写', '`for (int i=0; i<5; ++i);` 多加的分号', '括号后的 `;` 是一条==空语句==，导致循环白跑 5 次什么都不干，后面紧跟的 `{}` 只执行 1 次！']
          ],
          [
            { q: '语句 `if (x > 0); cout << "ok";` 当 `x = -5` 时输出？', opts: ['无输出', '输出 `ok`', '编译报错', '死循环'], ans: 1, exp: '`if (x > 0);` 后的分号结束了 `if`（控制体是空语句），`cout << "ok"` 永远会无条件执行！' },
            { q: '用花括号 `{}` 把多条语句括起来构成的整体称为？', opts: ['空语句', '复合语句（语句块）', '预处理语句', '表达式语句'], ans: 1, exp: '花括号括起的多条语句组成复合语句，在语法上当作单条语句使用。' }
          ]
        )
      ]),

      S('s4-2', '4.2', '选择结构', [
        T('t4-2-1', '4.2.1', '单分支的 if 语句',
          '当条件表达式为真（非 0）时执行分支体，为假（0）时直接跳过。',
          [
            '语法：`if (条件表达式) 语句;`；当分支体包含多条语句时 ==必须用 `{ }` 括成复合语句==。',
            '条件表达式可以是任意能转为 `bool` 的值：==非 0 为真，0 为假==。'
          ],
          {
            title: 'if_single.cpp（单分支求绝对值）',
            code: String.raw`#include <iostream>
int main() {
    int x = -15;
    if (x < 0) {
        x = -x;
    }
    std::cout << "绝对值 = " << x << "\n";
    return 0;
}`,
            output: `绝对值 = 15`
          },
          [
            ['常见失误', '漏写花括号 `{}`', '不写 `{}` 时 `if` ==只管紧跟它的第一条语句==，第二条语句无论缩进多整齐都会无条件执行！养成永远写 `{}` 的习惯。']
          ],
          [
            { q: '执行 `int a = 0; if (a = 3) cout << "Y";` 的结果是？', opts: ['无输出', '输出 `Y`', '输出 `3`', '编译报错'], ans: 1, exp: '`a = 3` 是赋值表达式，其值为 `3`（非零即真），所以进入分支输出 `Y`。' },
            { q: '执行 `int x = 1; if (x > 5) x = 2; x = 3;` 后 `x` 为？', opts: ['`1`', '`2`', '`3`', '`5`'], ans: 2, exp: '未加花括号时 `x = 3;` 不在 `if` 内，必定执行。' }
          ]
        ),
        T('t4-2-2', '4.2.2', '双分支的 if-else 语句',
          '非此即彼的二选一分支：条件为真执行 `if` 块，为假执行 `else` 块，两者必执行其一。',
          [
            '语法：`if (条件) { 语句块1 } else { 语句块2 }`。',
            '`else` 不能单独出现，也 ==不能在 `else` 后面直接写条件括号==（带条件必须写 `else if (...)`）。'
          ],
          {
            title: 'if_else.cpp（奇偶判定双分支）',
            code: String.raw`#include <iostream>
int main() {
    int n = 17;
    if (n % 2 == 0) {
        std::cout << n << " 是偶数\n";
    } else {
        std::cout << n << " 是奇数\n";
    }
    return 0;
}`,
            output: `17 是奇数`
          },
          [
            ['用法对比', '`if-else` vs 两个独立 `if`', '`if-else` 两个分支==互斥且最多判断一次条件==；两个并列 `if` 会依次判断两次，若第一个 `if` 修改了变量可能触发第二个 `if`。']
          ],
          [
            { q: '以下写法中存在语法错误的是？', opts: ['`if (a>0) x=1; else x=2;`', '`if (a>0) x=1; else (a<=0) x=2;`', '`if (a>0) x=1; else if (a<0) x=-1;`', '`if (a>0) { x=1; }`'], ans: 1, exp: '`else` 后不能直接跟条件表达式，必须写成 `else if (a<=0)` 或省略条件。' },
            { q: '双分支 `if-else` 执行一次时，两个分支会？', opts: ['都执行', '都不执行', '有且仅有一个执行', '随机执行'], ans: 2, exp: '条件非真即假，因此两个分支有且仅有一支被执行。' }
          ]
        ),
        T('t4-2-3', '4.2.3', 'if-else 语句的嵌套',
          '在 `if` 或 `else` 内部再套入新的 `if-else` 实现多级区间划分（如成绩分档）。',
          [
            '多档阶梯判断推荐使用扁平的 ==`if ... else if ... else`== 链，命中第一条真条件后其余分支全部跳过。',
            '==悬空 `else` 配对铁律==：`else` 永远与**上面最近、尚未配对、且在同一花括号块内**的 `if` 配对，==与缩进无关==！'
          ],
          {
            title: 'if_nested.cpp（成绩分档阶梯判断）',
            code: String.raw`#include <iostream>
int main() {
    int score = 86;
    if (score >= 90)      std::cout << "优秀\n";
    else if (score >= 80) std::cout << "良好\n";
    else if (score >= 60) std::cout << "及格\n";
    else                  std::cout << "不及格\n";
    return 0;
}`,
            output: `良好`
          },
          [
            ['必考陷阱', '悬空 `else` 与缩进欺骗', '代码 `if (a) if (b) x=1; else x=2;` 中，`else` 无论缩进跟谁对齐，都==严格配对内层的 `if (b)`==！想配外层 `if (a)` 必须给内层套 `{}`。']
          ],
          [
            { q: '设 `a = 0, b = 1`，执行 `if (a) if (b) cout<<"1"; else cout<<"2";` 输出？', opts: ['`1`', '`2`', '无任何输出', '编译错'], ans: 2, exp: '`else` 配对内层 `if (b)`；外层 `if (a)` 为假直接跳过整个内层 `if-else`，故无输出！' },
            { q: '多级 `if-else if-else` 结构中，如果多个条件同时为真，会执行哪一支？', opts: ['全部执行', '只执行最先满足的那一支', '只执行最后一支', '报错'], ans: 1, exp: '自上而下判断，命中首个真分支后即刻跳过后续所有 `else if`/`else`。' }
          ]
        ),
        T('t4-2-4', '4.2.4', '条件运算符',
          'C++ 中唯一的三目运算符 `条件 ? 表达式1 : 表达式2`，是简洁版双分支表达式。',
          [
            '求值规则：条件为真则计算并返回 ==表达式1==；为假则计算并返回 ==表达式2==（另一侧不会被求值）。',
            '条件运算符 ==右结合==，可嵌套使用，但超过两层建议改回 `if-else` 保持可读性。'
          ],
          {
            title: 'ternary.cpp（一行求两数较大值）',
            code: String.raw`#include <iostream>
int main() {
    int a = 12, b = 25;
    int maxVal = (a > b) ? a : b;
    std::cout << "较大值 = " << maxVal << "\n";
    return 0;
}`,
            output: `较大值 = 25`
          },
          [
            ['特殊注意', '`? :` 与 `<<` 的优先级陷阱', '输出时写 `cout << a > b ? a : b;` 会因为 `<<` 优先级高于 `>` 报错！必须加括号：==`cout << (a > b ? a : b);`==。']
          ],
          [
            { q: '表达式 `int x = 3, y = 5; int z = x > y ? x + 1 : y * 2;` 后 `z` 等于？', opts: ['`4`', '`10`', '`3`', '`5`'], ans: 1, exp: '`3 > 5` 为假，取冒号后的 `y * 2 = 10`。' },
            { q: 'C++ 中唯一的三目运算符是？', opts: ['`&&`', '`? :`', '`::`', '`,`'], ans: 1, exp: '条件运算符 `? :` 需要 3 个操作数，是唯一三目运算符。' }
          ]
        ),
        T('t4-2-5', '4.2.5', '带初始表达式的 if-else 语句',
          'C++17 引入的现代语法，允许在 `if` 括号内先声明临时变量再判断，缩小变量作用域。',
          [
            '语法：==`if (初始化语句; 条件表达式) { ... } else { ... }`==（注意中间用分号 `;` 隔开）。',
            '初始化的变量在 `if` 和 `else` 分支内均可见，==离开 `if-else` 后自动销毁==，不污染外层作用域（`switch` 同样支持）。'
          ],
          {
            title: 'if_init.cpp（C++17 带初始化语句的 if-else）',
            code: String.raw`#include <iostream>
int main() {
    int a = 15, b = 4;
    if (int rem = a % b; rem == 0) {
        std::cout << "整除\n";
    } else {
        std::cout << "不能整除，余数 = " << rem << "\n";
    }
    // rem 在此处已失效，避免变量名污染后续代码
    return 0;
}`,
            output: `不能整除，余数 = 3`
          },
          [
            ['作用域辨析', 'C++17 `if (init; cond)` 变量生存范围', '变量 `rem` 不仅在 `if` 块有效，在配对的 ==`else` 块里也同样有效==，但出了整个 `if-else` 即销毁。']
          ],
          [
            { q: '在 `if (int k = f(); k > 0) { ... } else { ... }` 中，变量 `k` 的作用域是？', opts: ['仅在 `if` 分支内', '在整个 `if` 和 `else` 分支内均有效', '在整个 `main()` 内有效', '编译报错'], ans: 1, exp: 'C++17 规定 `if` 初始化语句声明的变量覆盖其整个 `if` 及关联 `else` 块。' },
            { q: '带初始表达式的 `if` 语句是在哪个 C++ 标准中引入的？', opts: ['C++98', 'C++11', 'C++17', 'C89'], ans: 2, exp: '该特性由 C++17 标准正式引入。' }
          ]
        ),
        T('t4-2-6', '4.2.6', 'switch 语句',
          '针对同一个整型或枚举表达式的多个离散常量值进行多路精准分支。',
          [
            '`switch (表达式)` 的表达式只能是 ==整型、字符型或枚举型==（不能是 `double` 或 `string`！）。',
            '每个 `case` 后必须是 ==互不相同的常量表达式==；命中后如不写 ==`break;`== 会继续向下 ==穿透执行== 后续 `case`！'
          ],
          {
            title: 'switch_demo.cpp（菜单分派与合理利用穿透）',
            code: String.raw`#include <iostream>
int main() {
    int month = 4;
    switch (month) {
        case 3: case 4: case 5: // 多个 case 共享同一分支体
            std::cout << "春季\n";
            break;
        default:
            std::cout << "其他季节\n";
            break;
    }
    return 0;
}`,
            output: `春季`
          },
          [
            ['高频易错', '`case` 穿透与 `default` 位置', '忘记写 `break` 会一路执行到下一个 `break` 或 `switch` 结尾；`default` 不必一定放最后，但放最后并加 `break` 最清晰。']
          ],
          [
            { q: '以下哪种类型的变量可以作为 `switch (x)` 的条件表达式 `x`？', opts: ['`double`', '`std::string`', '`char`', '`float`'], ans: 2, exp: '`switch` 只接受整型、字符型（本质为整型）及枚举型，不支持浮点与字符串。' },
            { q: '当 `x = 1` 时，执行下面代码输出？', code: String.raw`switch (x) {
    case 1: cout << "A";
    case 2: cout << "B"; break;
    default: cout << "C";
}`, opts: ['`A`', '`AB`', '`ABC`', '`B`'], ans: 1, exp: '`case 1` 后缺少 `break`，穿透进入 `case 2` 输出 `B` 后遇 `break` 才停止。' }
          ]
        )
      ]),

      S('s4-3', '4.3', '循环结构', [
        T('t4-3-1', '4.3.1', 'while 循环语句',
          '先判断条件、再执行循环体的“当型循环”，适合循环次数事先未知的场景。',
          [
            '语法：`while (条件) { 循环体 }`；若首次条件就为假，循环体 ==一次也不执行（0 次）==。',
            '循环体内必须有 ==使条件趋于假的状态更新语句==，否则会陷入死循环。'
          ],
          {
            title: 'while_digits.cpp（统计正整数位数）',
            code: String.raw`#include <iostream>
int main() {
    int n = 2026, digits = 0;
    while (n > 0) {
        n /= 10;
        ++digits;
    }
    std::cout << "位数 = " << digits << "\n";
    return 0;
}`,
            output: `位数 = 4`
          },
          [
            ['特殊用法', '`while (cin >> x)` 读入未知个数数据', '竞赛与实验最常用输入循环：不断读取直到遇到文件尾（Windows 按 `Ctrl+Z` 回车，Linux 按 `Ctrl+D`）自动结束。']
          ],
          [
            { q: '`while` 循环体最少可能被执行的次数是？', opts: ['0 次', '1 次', '2 次', '无限次'], ans: 0, exp: '`while` 先判断后执行，初始条件为假时执行 0 次。' },
            { q: '执行 `int i = 1, s = 0; while (i <= 4) { s += i; i += 2; }` 后 `s` 为？', opts: ['`10`', '`4`', '`6`', '`9`'], ans: 1, exp: '`i` 依次取 `1, 3`，`s = 1 + 3 = 4`，接着 `i` 变 `5` 结束循环。' }
          ]
        ),
        T('t4-3-2', '4.3.2', 'for 循环语句',
          '将初始化、条件判断、步进更新集中在一行的计数型循环，结构最紧凑清晰。',
          [
            '语法：`for (表达式1初始化; 表达式2条件; 表达式3更新) { 循环体 }`。',
            '执行顺序：==① 表达式1（仅1次）→ ② 判表达式2 → ③ 循环体 → ④ 表达式3 → 回到 ②==。',
            '三个表达式均可省略（如 `for (;;)` 是死循环），但 ==两个分号 `;` 绝对不能省==！'
          ],
          {
            title: 'for_sum.cpp（1 到 100 累加求和）',
            code: String.raw`#include <iostream>
int main() {
    int sum = 0;
    for (int i = 1; i <= 100; ++i) {
        sum += i;
    }
    std::cout << "1+...+100 = " << sum << "\n";
    return 0;
}`,
            output: `1+...+100 = 5050`
          },
          [
            ['作用域注意', '`for (int i = 0; ...)` 的变量范围', '在 `for` 括号内定义的循环变量 `i` ==仅在当前 `for` 循环内有效==，出了循环就不能再访问 `i`。']
          ],
          [
            { q: '关于 `for (e1; e2; e3) body;` 的执行顺序，正确的是？', opts: ['`e1 -> e2 -> e3 -> body`', '`e1 -> e2 -> body -> e3`', '`e2 -> e1 -> body -> e3`', '`e1 -> body -> e3 -> e2`'], ans: 1, exp: '每次都是先判条件 `e2`，为真再跑循环体 `body`，跑完体才执行步进 `e3`。' },
            { q: '`for (int i = 0; i < 10; i += 3)` 循环体共执行几次？', opts: ['3 次', '4 次', '5 次', '10 次'], ans: 1, exp: '`i` 依次取 `0, 3, 6, 9`，共 4 次，下一次 `i=12` 退出。' }
          ],
          [
            {
              tag: '经典算法',
              title: 'prime_check.cpp（试除法 O(√n) 高效判断素数）',
              desc: '只需试除到 `i * i <= n`（避免浮点 `sqrt` 误差），是循环章节必背基础算法。',
              code: String.raw`#include <iostream>
bool isPrime(int n) {
    if (n < 2) return false;
    for (int i = 2; i * i <= n; ++i) {
        if (n % i == 0) return false; // 发现因子立即返回
    }
    return true;
}
int main() {
    std::cout << "1~30 之间的素数: ";
    for (int x = 1; x <= 30; ++x)
        if (isPrime(x)) std::cout << x << " ";
    std::cout << "\n";
    return 0;
}`,
              output: `1~30 之间的素数: 2 3 5 7 11 13 17 19 23 29 `
            },
            {
              tag: '高频例题',
              title: 'narcissistic.cpp（枚举找出全部三位水仙花数）',
              desc: '拆解百位、十位、个位，验证各位立方和等于原数。',
              code: String.raw`#include <iostream>
int main() {
    std::cout << "三位水仙花数: ";
    for (int n = 100; n <= 999; ++n) {
        int a = n / 100, b = (n / 10) % 10, c = n % 10;
        if (a*a*a + b*b*b + c*c*c == n) std::cout << n << " ";
    }
    std::cout << "\n";
    return 0;
}`,
              output: `三位水仙花数: 153 370 371 407 `
            }
          ]
        ),
        T('t4-3-3', '4.3.3', 'do-while 循环语句',
          '先执行一次循环体、再检查条件的“直到型循环”，适合菜单交互与输入合法性校验。',
          [
            '语法：`do { 循环体 } while (条件);` —— 注意末尾 ==必须有分号 `;`==！',
            '无论条件初始为真还是为假，循环体 ==至少执行 1 次==。'
          ],
          {
            title: 'do_while.cpp（至少执行一次的特性验证）',
            code: String.raw`#include <iostream>
int main() {
    int n = 0;
    do {
        std::cout << "即使条件一开始为假，也执行了 n=" << n << "\n";
    } while (n > 0); // 末尾分号不可省略！
    return 0;
}`,
            output: `即使条件一开始为假，也执行了 n=0`
          },
          [
            ['核心区别', '`while` vs `do-while`', '`while` 先判后做（最少 ==0 次==）；`do-while` 先做后判（最少 ==1 次==），且 `do-while` 尾部必须带分号 `;`。']
          ],
          [
            { q: '`do-while` 循环体最少会被执行几次？', opts: ['0 次', '1 次', '2 次', '不确定'], ans: 1, exp: '先执行体再判断条件，因此必定至少执行 1 次。' },
            { q: '执行 `int x = 3; do { x -= 2; } while (x > 0);` 后 `x` 的值是？', opts: ['`1`', '`0`', '`-1`', '`3`'], ans: 2, exp: '第 1 轮 `x` 变 `1`（>0 继续）；第 2 轮 `x` 变 `-1`（不大于 0 退出）。' }
          ]
        ),
        T('t4-3-4', '4.3.4', '基于范围的 for 循环',
          'C++11 引入的简洁遍历语法，按顺序自动访问数组、字符串或 STL 容器中的每个元素。',
          [
            '只读遍历推荐 ==`for (const auto& x : container)`==（零拷贝且防止误改）。',
            '需要原地修改元素时，必须加引用 ==`for (auto& x : arr)`==，否则改的只是拷贝副本！'
          ],
          {
            title: 'range_for.cpp（范围 for 原地翻倍与遍历）',
            code: String.raw`#include <iostream>
int main() {
    int a[] = {1, 2, 3, 4};
    for (int& x : a) x *= 2; // 加 & 才能真正修改原数组！
    for (int x : a) std::cout << x << " ";
    std::cout << "\n";
    return 0;
}`,
            output: `2 4 6 8 `
          },
          [
            ['使用限制', '范围 `for` 何时不适用？', '当需要知道当前元素的==下标位置 `i`==，或者数组已经作为形参==退化为指针 `int*`==（丢失长度）时，不能直接用范围 `for`。']
          ],
          [
            { q: '想用范围 `for` 把数组 `int a[4]` 中每个元素都加 1，正确写法是？', opts: ['`for (int x : a) x++;`', '`for (int& x : a) x++;`', '`for (const int& x : a) x++;`', '`for (int* x : a) x++;`'], ans: 1, exp: '不加 `&` 改的是局部副本，加 `const` 则只读不可改，必须写 `int& x`。' },
            { q: '范围 `for` 循环可以直接用于下列哪一项？', opts: ['函数指针参数 `int* p`', '本地数组 `int a[5]` 与 `std::string`', '单个 `int` 变量', '`void*` 指针'], ans: 1, exp: '范围 `for` 要求对象具有已知边界（原生局部数组、字符串、STL 容器）。' }
          ]
        ),
        T('t4-3-5', '4.3.5', '循环的嵌套',
          '一个循环体内包含另一个循环，外层每转 1 次，内层从头到尾完整执行一轮。',
          [
            '典型应用：打印图形（九九乘法表、金字塔）、遍历二维矩阵、冒泡/选择排序。',
            '总执行次数约为 ==外层次数 × 内层次数==；内外层循环变量名 ==切忌重名==（惯用 `i`、`j`、`k`）。'
          ],
          {
            title: 'nested_loop.cpp（打印迷你下三角乘法表）',
            code: String.raw`#include <iostream>
int main() {
    for (int i = 1; i <= 3; ++i) {
        for (int j = 1; j <= i; ++j) {
            std::cout << j << "x" << i << "=" << i * j << "  ";
        }
        std::cout << "\n";
    }
    return 0;
}`,
            output: `1x1=1  
1x2=2  2x2=4  
1x3=3  2x3=6  3x3=9  `
          },
          [
            ['规律总结', '外层控行、内层控列', '打印图形和矩阵时记住口诀：==外层循环控制行数 `i`，内层循环控制当前行的列数 `j`==，每行结束后输出一次 `\'\\n\'`。']
          ],
          [
            { q: '下面嵌套循环中 `cnt++` 共执行多少次？', code: String.raw`int cnt = 0;
for (int i = 1; i <= 4; ++i)
    for (int j = 1; j <= i; ++j)
        ++cnt;`, opts: ['`16`', '`10`', '`8`', '`6`'], ans: 1, exp: '`i=1,2,3,4` 时内层分别执行 `1+2+3+4 = 10` 次。' },
            { q: '在双层循环的内层执行一条 `break;` 会跳出几层循环？', opts: ['跳出全部两层循环', '仅跳出最内层的那一层循环', '直接退出整个 `main()`', '跳过本轮继续内层'], ans: 1, exp: '`break` 永远只终止它直接所在的那一层循环或 `switch`。' }
          ],
          [
            {
              tag: '经典图形',
              title: 'pyramid_star.cpp（嵌套循环打印居中星号金字塔）',
              desc: '外层控行 `i`（1~N），内层先打 `N - i` 个空格，再打 `2*i - 1` 个星号。',
              code: String.raw`#include <iostream>
int main() {
    int n = 4;
    for (int i = 1; i <= n; ++i) {
        for (int sp = 0; sp < n - i; ++sp) std::cout << ' ';
        for (int st = 0; st < 2 * i - 1; ++st) std::cout << '*';
        std::cout << '\n';
    }
    return 0;
}`,
              output: `   *
  ***
 *****
*******`
            }
          ]
        ),
        T('t4-3-6', '4.3.6', 'break 语句',
          '立即强行终止当前所在的循环或 `switch`，跳到该结构之后的下一条语句。',
          [
            '适用范围：仅能用在 ==循环语句（`for/while/do-while`）== 和 ==`switch` 语句== 中。',
            '在多层嵌套循环中，`break` ==只跳出最内层的那一层循环==。'
          ],
          {
            title: 'break_demo.cpp（找到第一个目标值后立即提前结束）',
            code: String.raw`#include <iostream>
int main() {
    int a[] = {4, 9, 12, 15, 18};
    for (int i = 0; i < 5; ++i) {
        if (a[i] % 3 == 0) {
            std::cout << "首个 3 的倍数在下标 " << i << "，值=" << a[i] << "\n";
            break; // 找到立即停止，不再白扫后面元素
        }
    }
    return 0;
}`,
            output: `首个 3 的倍数在下标 1，值=9`
          },
          [
            ['如何跳多层', '一次跳出多层嵌套循环', '常用两种干净方式：① 设置布尔标志 `bool found = false;` 供外层检查；② 把循环放进函数里直接用 ==`return`== 一次性返回！']
          ],
          [
            { q: '执行 `for (int i = 1; i <= 5; ++i) { if (i == 3) break; cout << i; }` 输出？', opts: ['`12`', '`1245`', '`123`', '`12345`'], ans: 0, exp: '`i=3` 时触发 `break` 立即结束整个循环，故只输出 `12`。' },
            { q: '单独在 `if` 语句里（外面没有循环也没有 `switch`）写 `break;` 会？', opts: ['跳出 `if` 分支', '直接编译报错', '结束程序', '什么都不做'], ans: 1, exp: '`break` 只能用于循环或 `switch` 内部，不能用来跳出单纯的 `if`。' }
          ]
        ),
        T('t4-3-7', '4.3.7', 'continue 语句',
          '提前结束本次循环体剩余代码，直接进入下一次循环判断。',
          [
            '在 `for` 循环中，`continue` 会 ==先跳去执行步进更新表达式（如 `++i`）== 再判条件。',
            '在 `while` / `do-while` 中，`continue` ==直接跳回条件判断==，若计数自增写在 `continue` 后面会造成死循环！'
          ],
          {
            title: 'continue_demo.cpp（跳过所有偶数，只打印奇数）',
            code: String.raw`#include <iostream>
int main() {
    for (int i = 1; i <= 6; ++i) {
        if (i % 2 == 0) continue; // 跳过偶数，仍会正常执行 ++i
        std::cout << i << " ";
    }
    std::cout << "\n";
    return 0;
}`,
            output: `1 3 5 `
          },
          [
            ['典型易混', '`break` vs `continue`', '==`break` 是“彻底砸锅散伙”==（整个循环结束）；==`continue` 是“跳过本轮，下轮继续”==。此外 `continue` 只能用于循环，不能用于 `switch`！']
          ],
          [
            { q: '执行 `for (int i = 1; i <= 5; ++i) { if (i == 3) continue; cout << i; }` 输出？', opts: ['`12`', '`1245`', '`12345`', '死循环'], ans: 1, exp: '`i=3` 时跳过输出直接 `++i` 进入 `i=4`，故输出 `1245`。' },
            { q: '`while (i < 5) { if (i == 2) continue; ++i; }` 当初始 `i = 0` 时会发生？', opts: ['正常结束', '跳过 2 正常输出', '在 `i == 2` 时陷入无限死循环', '编译报错'], ans: 2, exp: '`while` 中 `continue` 直接跳回 `i < 5` 跳过了 `++i`，导致 `i` 永远卡在 `2`！' }
          ]
        )
      ])
    ]
  });

  // ==================== 第5章 数组 ====================
  registerChapter({
    id: 'ch5',
    title: '第5章 数组',
    desc: '一维与二维连续内存数组、C 风格字符数组及现代 string 字符串。',
    sections: [
      L('t5-1', '5.1', '项目引入——学生成绩管理系统',
        '当需要同时保存几十上百个同类型数据时，用数组替代零散变量可配合循环批量高效处理。',
        [
          '数组把一批 ==相同数据类型== 的元素存放在 ==一段地址连续的内存空间== 中，通过统一数组名 + 下标 $O(1)$ 随机访问。',
          '典型批量操作：循环录入、求总分/平均分、打擂台求最高分/最低分、统计分数段与排序。'
        ],
        {
          title: 'grade_intro.cpp（批量统计平均分与最高分）',
          code: String.raw`#include <iostream>
int main() {
    double scores[4] = {88.5, 96.0, 79.5, 92.0};
    double sum = 0, best = scores[0];
    for (int i = 0; i < 4; ++i) {
        sum += scores[i];
        if (scores[i] > best) best = scores[i];
    }
    std::cout << "平均分=" << sum / 4 << ", 最高分=" << best << "\n";
    return 0;
}`,
          output: `平均分=89, 最高分=96`
        },
        [
          ['算法细节', '打擂台求最值的初值设定', '求数组最大值时初值应设为 ==`best = a[0]`==，绝不能随便设为 `0`（万一数组全是负数就错啦！）。']
        ],
        [
          { q: '数组中的全部元素必须满足的条件是？', opts: ['数值大小相同', '数据类型完全相同且内存连续', '个数必须是偶数', '必须按升序存放'], ans: 1, exp: '数组要求元素同类型且在内存中连续排列，从而按固定步长计算下标地址。' },
          { q: '求可能含负数的数组 `a[n]` 最大值时，`maxVal` 最稳妥的初值是？', opts: ['`0`', '`-1`', '`a[0]`', '`n`'], ans: 2, exp: '用首个真实元素 `a[0]` 作擂主，对正负数均完全正确。' }
        ]
      ),

      S('s5-2', '5.2', '一维数组', [
        T('t5-2-1', '5.2.1', '一维数组的定义',
          '声明固定长度的一维连续元素序列，下标严格从 `0` 开始。',
          [
            '语法：`类型名 数组名[常量表达式];` —— 标准 C++ 要求数组长度是 ==编译期常量==（如 `constexpr int N = 10; int a[N];`）。',
            '长度为 `N` 的数组，合法下标范围是 ==`0` 到 `N - 1`==！C++ 不自动检查越界，访问 `a[N]` 属于严重越界风险。'
          ],
          {
            title: 'arr1d_def.cpp（数组大小与元素个数计算）',
            code: String.raw`#include <iostream>
int main() {
    int a[5] = {10, 20, 30, 40, 50};
    std::size_t len = sizeof(a) / sizeof(a[0]); // 总字节 / 单元素字节
    std::cout << "总字节=" << sizeof(a) << ", 元素数=" << len
              << ", 尾元素=" << a[len - 1] << "\n";
    return 0;
}`,
            output: `总字节=20, 元素数=5, 尾元素=50`
          },
          [
            ['特殊语句', '`sizeof(a) / sizeof(a[0])` 算长度', '在数组定义所在作用域内，`sizeof(a)` 返回==整个数组占用的总字节数==（5×4=20），除以单元素大小即可得到元素个数；注意传给函数退化成指针后该公式失效！']
          ],
          [
            { q: '定义 `int a[10];` 后，能合法访问的最大下标元素是？', opts: ['`a[10]`', '`a[9]`', '`a[11]`', '`a[1]`'], ans: 1, exp: 'C++ 数组下标从 `0` 起算，10 个元素的合法下标是 `0 ~ 9`。' },
            { q: '定义 `double d[4];`（`double` 占 8 字节），`sizeof(d)` 的值是？', opts: ['`4`', '`8`', '`32`', '`16`'], ans: 2, exp: '总字节数 = 元素个数 4 × 8 字节 = 32 字节。' }
          ]
        ),
        T('t5-2-2', '5.2.2', '一维数组的初始化',
          '在定义数组的同时用花括号 `{}` 赋初值，掌握“部分初始化自动补零”规律。',
          [
            '==部分初始化规则==：只给前几个元素初值时，其余未写元素 ==自动补 0==！因此 ==`int a[100] = {0};` 或 `int a[100]{};`== 是清零大数组最简写法。',
            '==省略长度初始化==：`int a[] = {1, 2, 3};` 编译器自动按初值个数推导出长度为 `3`。',
            '注意：数组名代表常量地址，==不能用 `b = a;` 整体直接赋值数组==，必须循环拷贝（或改用 `std::array`/`std::vector`）。'
          ],
          {
            title: 'arr1d_init.cpp（部分初始化补零与自动推导长度）',
            code: String.raw`#include <iostream>
int main() {
    int a[5] = {7, 8};  // 其余自动补 0 -> {7, 8, 0, 0, 0}
    int b[] = {1, 2, 3}; // 自动推导长度为 3
    for (int x : a) std::cout << x << " ";
    std::cout << "| b 长度=" << sizeof(b) / sizeof(b[0]) << "\n";
    return 0;
}`,
            output: `7 8 0 0 0 | b 长度=3`
          },
          [
            ['极易误解', '`int a[5] = {1};` 不是全初始化为 1！', '该语句只把 `a[0]` 设为 `1`，==后面 `a[1]~a[4]` 全被补成 `0`==！想全部填成 `1` 需用循环或 `std::fill(a, a + 5, 1)`。']
          ],
          [
            { q: '执行 `int a[4] = {2};` 后，`a[0]` 到 `a[3]` 依次是？', opts: ['`2, 2, 2, 2`', '`2, 0, 0, 0`', '`2, 随机, 随机, 随机`', '编译错'], ans: 1, exp: '部分初始化时，剩余未显式指定初值的元素一律自动初始化为 `0`。' },
            { q: '下列数组初始化写法中，**错误**的是？', opts: ['`int a[] = {1, 2};`', '`int a[3] = {};`', '`int a[2] = {1, 2, 3};`', '`int a[5] = {1};`'], ans: 2, exp: '初值个数（3 个）超过了数组容量（2 个），编译直接报错。' }
          ]
        ),
        T('t5-2-3', '5.2.3', '一维数组的应用',
          '掌握一维数组最核心的四大经典算法：冒泡排序（含提前终止优化）、选择排序、二分查找与原地逆置！',
          [
            '==冒泡排序法（Bubble Sort）==：相邻元素两两比较，逆序即交换，每趟把当前最大元素“浮”到末尾；共需 ==`n - 1` 趟==，第 `i` 趟比较 ==`n - 1 - i` 次==；加入布尔标志 ==`swapped`==，若某一趟一次都没交换说明已有序，立刻提前结束！',
            '==选择排序法（Selection Sort）==：第 `i` 趟在未排序区间 `[i, n-1]` 中找最小元素下标 `minIdx`，最后 ==只交换一次== `swap(a[i], a[minIdx])`（比冒泡交换次数更少）。',
            '==二分查找（折半查找）==：前提是数组 ==必须已经有序==！每次取中点 ==`mid = l + (r - l) / 2`==（防 `(l + r)` 溢出），每次砍半，时间复杂度仅 ==$O(\\log n)$==！',
            '==数组原地逆置==：左右双指针 `l = 0, r = n - 1` 对向逼近交换 `swap(a[l++], a[r--])`，无需额外辅助数组。'
          ],
          {
            title: 'bubble_sort_opt.cpp（冒泡排序法 · 带提前结束优化与过程追踪）',
            desc: '经典冒泡排序完整实现，打印每趟排序后的数组状态；若某一趟无交换则直接提前结束！',
            code: String.raw`#include <iostream>
#include <utility>
int main() {
    int a[] = {5, 2, 9, 1, 6};
    int n = 5;
    for (int i = 0; i < n - 1; ++i) {
        bool swapped = false; // 优化标志：记录本趟是否发生过交换
        for (int j = 0; j < n - 1 - i; ++j) {
            if (a[j] > a[j + 1]) {
                std::swap(a[j], a[j + 1]);
                swapped = true;
            }
        }
        std::cout << "第 " << i + 1 << " 趟: ";
        for (int x : a) std::cout << x << " ";
        std::cout << "\n";
        if (!swapped) break; // 本趟零交换 -> 已经彻底有序，提前退出！
    }
    return 0;
}`,
            output: `第 1 趟: 2 5 1 6 9 
第 2 趟: 2 1 5 6 9 
第 3 趟: 1 2 5 6 9 
第 4 趟: 1 2 5 6 9 `
          },
          [
            ['算法对比', '冒泡排序 vs 选择排序', '两者时间复杂度均为 ==$O(n^2)$==；==冒泡排序是稳定排序==（相等元素相对位置不变）且对近乎有序数组加 `swapped` 优化最快可达 $O(n)$；==选择排序每趟最多交换 1 次==，搬动数据少，但不稳定。'],
            ['前提辨析', '顺序查找 vs 二分查找', '==顺序查找==对无序数组直接从头扫到尾（$O(n)$）；==二分查找==速度极快（$O(\\log n)$），但==前提必须是数组已排好序==！']
          ],
          [
            { q: '对含 6 个元素的数组做冒泡排序，外层最多需要排几趟？', opts: ['6 趟', '5 趟', '3 趟', '1 趟'], ans: 1, exp: '每趟确定 1 个元素的最终位置，前 5 个归位后最后 1 个自然有序，共 `n - 1 = 5` 趟。' },
            { q: '使用二分查找法在数组中寻找目标值，必须满足的前提条件是？', opts: ['数组长度为偶数', '元素全为正数', '数组元素已经有序排列', '没有重复元素'], ans: 2, exp: '二分查找依赖单调有序性来舍弃一半区间。' }
          ],
          [
            {
              tag: '选择排序',
              title: 'selection_sort.cpp（选择排序法完整实现）',
              desc: '每趟只记录最小元素的下标 `minIdx`，内层结束后统一交换一次。',
              code: String.raw`#include <iostream>
#include <utility>
int main() {
    int a[] = {29, 10, 14, 37, 13};
    int n = 5;
    for (int i = 0; i < n - 1; ++i) {
        int minIdx = i;
        for (int j = i + 1; j < n; ++j) {
            if (a[j] < a[minIdx]) minIdx = j;
        }
        if (minIdx != i) std::swap(a[i], a[minIdx]);
    }
    std::cout << "选择排序结果: ";
    for (int x : a) std::cout << x << " ";
    std::cout << "\n";
    return 0;
}`,
              output: `选择排序结果: 10 13 14 29 37 `
            },
            {
              tag: '二分查找',
              title: 'binary_search.cpp（有序数组折半查找完整实现）',
              desc: '使用闭区间 `[l, r]` 与 `l + (r - l) / 2` 防溢出中点公式。',
              code: String.raw`#include <iostream>
int binarySearch(const int a[], int n, int target) {
    int l = 0, r = n - 1;
    while (l <= r) {
        int mid = l + (r - l) / 2;
        if (a[mid] == target) return mid;
        else if (a[mid] < target) l = mid + 1;
        else r = mid - 1;
    }
    return -1; // 未找到返回 -1
}
int main() {
    int a[] = {3, 7, 12, 19, 25, 41, 60};
    std::cout << "查找 25 -> 下标 " << binarySearch(a, 7, 25) << "\n";
    std::cout << "查找 18 -> 下标 " << binarySearch(a, 7, 18) << "\n";
    return 0;
}`,
              output: `查找 25 -> 下标 4
查找 18 -> 下标 -1`
            },
            {
              tag: '双指针逆置',
              title: 'array_reverse.cpp（左右双指针原地逆置数组）',
              desc: '不额外开新数组，$O(1)$ 空间将整个数组头尾翻转。',
              code: String.raw`#include <iostream>
#include <utility>
int main() {
    int a[] = {10, 20, 30, 40, 50};
    for (int l = 0, r = 4; l < r; ++l, --r) {
        std::swap(a[l], a[r]);
    }
    for (int x : a) std::cout << x << " ";
    std::cout << "\n";
    return 0;
}`,
              output: `50 40 30 20 10 `
            }
          ]
        )
      ]),

      S('s5-3', '5.3', '二维数组', [
        T('t5-3-1', '5.3.1', '二维数组的定义',
          '逻辑上是「行 × 列」表格矩阵，底层物理内存严格按 ==行优先（Row-Major）== 连续平铺存放。',
          [
            '语法：`类型名 数组名[行数][列数];`（如 `int m[3][4];` 表示 3 行 4 列共 12 个 `int`）。',
            '内存顺序：先存完第 0 行所有列，紧接着存第 1 行，因此元素 `m[i][j]` 偏移量是 ==`i * 列数 + j`==。'
          ],
          {
            title: 'arr2d_mem.cpp（验证二维数组行优先连续存储）',
            code: String.raw`#include <iostream>
int main() {
    int m[2][3] = {{1, 2, 3}, {4, 5, 6}};
    std::cout << "总字节=" << sizeof(m) << ", 单行字节=" << sizeof(m[0]) << "\n";
    std::cout << "m[0][2] 后紧邻 m[1][0]: " << (&m[1][0] - &m[0][2]) << " 格\n";
    return 0;
}`,
            output: `总字节=24, 单行字节=12
m[0][2] 后紧邻 m[1][0]: 1 格`
          },
          [
            ['结构本质', '二维数组 = “元素为一维数组”的数组', '`m[0]` 本身就是第 0 行长度为 3 的一维数组名，因此 `sizeof(m[0])` 等于一行的字节数（12）。']
          ],
          [
            { q: '定义 `int a[3][4];` 后，按行优先存储时 `a[1][2]` 是整个数组的第几个元素（从第 1 个算起）？', opts: ['第 6 个', '第 7 个', '第 5 个', '第 8 个'], ans: 1, exp: '下标偏移 `1 * 4 + 2 = 6`（从 0 起算），因此是第 7 个元素。' },
            { q: 'C++ 中二维数组在内存中的存放顺序是？', opts: ['按列优先连续存放', '按行优先连续存放', '分散在堆上各处', '随机存放'], ans: 1, exp: 'C/C++ 严格采用行优先（Row-Major）连续存储。' }
          ]
        ),
        T('t5-3-2', '5.3.2', '二维数组的初始化',
          '支持按行分组 `{ {}, {} }` 或扁平顺序 `{ ... }` 赋值，省略维度时有严格规定。',
          [
            '可以 ==省略第一维（行数）==，但 ==绝不能省略第二维（列数）==！因为编译器需要列数才知道每行几个元素。',
            '未写全的尾部元素同样自动补 `0`。'
          ],
          {
            title: 'arr2d_init.cpp（二维数组省略行数的合法写法）',
            code: String.raw`#include <iostream>
int main() {
    int a[][3] = {{1, 2}, {4}}; // 自动推导为 2 行 3 列，空位补 0
    for (int i = 0; i < 2; ++i) {
        for (int j = 0; j < 3; ++j) std::cout << a[i][j] << " ";
        std::cout << "\n";
    }
    return 0;
}`,
            output: `1 2 0 
4 0 0 `
          },
          [
            ['极易出错', '`int a[][3]` 合法 vs `int a[2][]` 非法', '不管是定义初始化还是后续做==函数形参==，二维数组永远只能省==行数==，==列数必须写明==！']
          ],
          [
            { q: '以下二维数组定义并初始化的语句中，**不合法**的是？', opts: ['`int a[2][3] = {1,2,3,4};`', '`int a[][3] = {1,2,3,4};`', '`int a[2][] = {{1,2},{3,4}};`', '`int a[2][3] = {{1},{2}};`'], ans: 2, exp: '二维数组初始化绝不能省略列数，故 `int a[2][]` 编译报错。' },
            { q: '`int a[][3] = {1, 2, 3, 4};` 编译器推导出的行数是？', opts: ['1 行', '2 行', '3 行', '4 行'], ans: 1, exp: '每行 3 列，4 个初值需要 2 行（第 2 行补两个 0）。' }
          ]
        ),
        T('t5-3-3', '5.3.3', '二维数组的应用',
          '用双层循环完成矩阵转置、行列求和、对角线求和与杨辉三角等经典计算。',
          [
            '矩阵转置（行列互换）：将 `a[i][j]` 存入 `b[j][i]`；方阵原地转置只需遍历 ==上三角 `j = i + 1` 开始== 交换 `a[i][j]` 与 `a[j][i]`（若全表遍历会换两遍又变回原样！）。',
            '主对角线满足 ==`i == j`==，副对角线满足 ==`i + j == n - 1`==。'
          ],
          {
            title: 'matrix_transpose.cpp（方阵原地转置与主对角线和）',
            code: String.raw`#include <iostream>
#include <utility>
int main() {
    int m[3][3] = {{1,2,3}, {4,5,6}, {7,8,9}};
    int diag = 0;
    for (int i = 0; i < 3; ++i) {
        diag += m[i][i];
        for (int j = i + 1; j < 3; ++j) std::swap(m[i][j], m[j][i]);
    }
    std::cout << "主对角线和=" << diag << ", 转置后 m[0][1]=" << m[0][1] << "\n";
    return 0;
}`,
            output: `主对角线和=15, 转置后 m[0][1]=4`
          },
          [
            ['经典陷阱', '方阵原地转置遍历范围', '若内层 `j` 从 `0` 遍历到 `n-1`，每对对称元素会被交换两次导致==原地不变==，必须令 `j` 从 `i + 1` 开始！']
          ],
          [
            { q: '在 `n × n` 方阵中，副对角线（右上到左下）元素的行列下标关系是？', opts: ['`i == j`', '`i + j == n`', '`i + j == n - 1`', '`i - j == 1`'], ans: 2, exp: '下标从 0 到 `n-1`，右上角 `(0, n-1)` 到左下角 `(n-1, 0)` 恒满足 `i + j == n - 1`。' },
            { q: '对 3×3 方阵原地转置时，内层 `j` 应从哪开始？', opts: ['`0`', '`i + 1`', '`1`', '`2`'], ans: 1, exp: '只交换主对角线上方元素（`j > i`），防止同一对元素被交换两次还原。' }
          ],
          [
            {
              tag: '杨辉三角',
              title: 'pascal_triangle.cpp（二维数组构造并打印 5 行杨辉三角）',
              desc: '每行首尾为 `1`，其余每个元素等于上一行正上方与左上方两数之和：`yh[i][j] = yh[i-1][j-1] + yh[i-1][j]`。',
              code: String.raw`#include <iostream>
int main() {
    const int N = 5;
    int yh[N][N]{};
    for (int i = 0; i < N; ++i) {
        yh[i][0] = yh[i][i] = 1;
        for (int j = 1; j < i; ++j) {
            yh[i][j] = yh[i - 1][j - 1] + yh[i - 1][j];
        }
        for (int j = 0; j <= i; ++j) std::cout << yh[i][j] << " ";
        std::cout << "\n";
    }
    return 0;
}`,
              output: `1 
1 1 
1 2 1 
1 3 3 1 
1 4 6 4 1 `
            },
            {
              tag: '矩阵乘法',
              title: 'matrix_multiply.cpp（2×3 矩阵乘以 3×2 矩阵标准三层循环）',
              desc: '`C[i][j] += A[i][k] * B[k][j]`，注意结果矩阵 `C` 必须先清零初始化 `{}`！',
              code: String.raw`#include <iostream>
int main() {
    int A[2][3] = {{1, 2, 3}, {4, 5, 6}};
    int B[3][2] = {{7, 8}, {9, 10}, {11, 12}};
    int C[2][2]{};
    for (int i = 0; i < 2; ++i)
        for (int j = 0; j < 2; ++j)
            for (int k = 0; k < 3; ++k)
                C[i][j] += A[i][k] * B[k][j];
    for (int i = 0; i < 2; ++i) {
        std::cout << C[i][0] << " " << C[i][1] << "\n";
    }
    return 0;
}`,
              output: `58 64
139 154`
            }
          ]
        )
      ]),

      S('s5-4', '5.4', '字符串', [
        T('t5-4-1', '5.4.1', 'C 风格的字符串',
          '以空字符 `\'\\0\'`（ASCII 值为 0）作为结尾标志的 `char` 字符数组。',
          [
            '用字符串字面量初始化 `char s[] = "hello";` 时，编译器自动在末尾补 ==`\'\\0\'`==，故数组长度是 ==6（不是 5）==！',
            '常用 `<cstring>` 函数：==`strlen(s)`== 求有效字符数（==不含 `\'\\0\'`==）、`strcpy` 拷贝、`strcmp(s1, s2)` 字典序比较（相等返回 ==`0`==）。'
          ],
          {
            title: 'cstr_demo.cpp（sizeof 与 strlen 对比及 strcmp）',
            code: String.raw`#include <cstring>
#include <iostream>
int main() {
    char s1[] = "Hello";
    char s2[] = "Hello";
    std::cout << "sizeof=" << sizeof(s1) << ", strlen=" << std::strlen(s1) << "\n";
    std::cout << "strcmp 相等返回: " << std::strcmp(s1, s2) << "\n";
    return 0;
}`,
            output: `sizeof=6, strlen=5
strcmp 相等返回: 0`
          },
          [
            ['必考辨析', '`sizeof(s)` vs `strlen(s)` 以及 `==` vs `strcmp`', '① `sizeof` 算整个数组总字节（==包含 `\'\\0\'`==），`strlen` 只数 `\'\\0\'` 之前的字符数（==不含 `\'\\0\'`==）；② 比较两个 C 字符数组内容相等==不能写 `s1 == s2`==（那是在比首地址！），必须用 `strcmp(s1, s2) == 0`。']
          ],
          [
            { q: '定义 `char s[] = "abc";`，`sizeof(s)` 和 `strlen(s)` 分别是？', opts: ['`3` 和 `3`', '`4` 和 `3`', '`3` 和 `4`', '`4` 和 `4`'], ans: 1, exp: '末尾藏有 `\'\\0\'`，数组占 4 字节，但有效字符串长度为 3。' },
            { q: '`std::strcmp("apple", "apple")` 的返回值是？', opts: ['`true` (1)', '`0`', '`-1`', '`5`'], ans: 1, exp: '`strcmp` 两串相等返回 `0`，前小后大返回负值，前大后小返回正值。' }
          ]
        ),
        T('t5-4-2', '5.4.2', 'string 类型字符串',
          'C++ 标准库 `<string>` 提供的现代字符串类，自动管理内存且支持直观的运算符操作。',
          [
            '直接支持 ==`=` 赋值、`+`/`+=` 拼接、`==`/`<` 字典序比较==，彻底告别 C 字符串数组越界与 `strcpy` 麻烦。',
            '常用成员函数：==`s.size()`/`s.length()`==（$O(1)$ 取长度）、`s.empty()`、`s.substr(pos, len)`（截取子串）、`s.find(sub)`（找不到返回 ==`string::npos`==）。'
          ],
          {
            title: 'string_basics.cpp（string 拼接、比较、查找与切片）',
            code: String.raw`#include <iostream>
#include <string>
int main() {
    std::string a = "Hello", b = "C++";
    std::string c = a + " " + b;
    std::size_t pos = c.find("C++");
    std::cout << c << " | len=" << c.size()
              << " | 子串=" << c.substr(pos, 3) << "\n";
    return 0;
}`,
            output: `Hello C++ | len=9 | 子串=C++`
          },
          [
            ['重要注意', '`string` 拼接字面量规则', '`+` 两侧至少要有一个 `std::string` 对象！写法 `"Hello" + "World"` 会报错（两个都是 C 指针），而 `s + "World"` 合法。']
          ],
          [
            { q: '当 `s.find("xyz")` 在字符串 `s` 中未找到子串时，返回值等于？', opts: ['`0`', '`std::string::npos`', '`false`', '`s.size()`'], ans: 1, exp: '查找失败返回无符号常量 `std::string::npos`，应写 `if (pos != string::npos)` 判断。' },
            { q: '`std::string s = "abcdef";` 执行 `s.substr(2, 3)` 得到？', opts: ['`"bcd"`', '`"cde"`', '`"cd"`', '`"cdef"`'], ans: 1, exp: '从下标 `2`（字符 `\'c\'`）开始截取长度为 `3` 的子串，即 `"cde"`。' }
          ]
        ),
        T('t5-4-3', '5.4.3', 'string 的应用举例',
          '用 `std::string` 结合循环与数值互转函数快速完成回文判断、单词统计和数字字符串解析。',
          [
            '字符串与数值互转（C++11 `<string>`）：==`std::stoi(s)`/`std::stod(s)`==（串转数）与 ==`std::to_string(num)`==（数转串）。',
            '结合 `<cctype>` 字符判别函数：`isalpha`、`isdigit`、`toupper`、`tolower` 让文本处理极为简洁。'
          ],
          {
            title: 'string_app.cpp（回文判断与数值/字符串互转）',
            code: String.raw`#include <iostream>
#include <string>
int main() {
    std::string s = "level";
    bool isPal = true;
    for (std::size_t l = 0, r = s.size() - 1; l < r; ++l, --r) {
        if (s[l] != s[r]) { isPal = false; break; }
    }
    std::string code = "ID-" + std::to_string(std::stoi("41") + 1);
    std::cout << s << " 是回文? " << std::boolalpha << isPal << " | " << code << "\n";
    return 0;
}`,
            output: `level 是回文? true | ID-42`
          },
          [
            ['特殊提醒', '空串时 `s.size() - 1` 下溢陷阱', '`s.size()` 是无符号整数！如果 `s` 为空串（`size() == 0`），`s.size() - 1` 会下溢成极大正数！循环前务必判空或用 `l + 1 < s.size()`。']
          ],
          [
            { q: '将整数 `2026` 转换为 `std::string` 对象 `"2026"` 应调用？', opts: ['`std::stoi(2026)`', '`std::to_string(2026)`', '`std::strlen(2026)`', '`(string)2026`'], ans: 1, exp: '`std::to_string` 负责数值转字符串，`std::stoi` 负责字符串转整数。' },
            { q: '判断字符 `ch` 是否为数字字符 `\'0\'~\'9\'`，标准 `<cctype>` 函数是？', opts: ['`std::isdigit(ch)`', '`std::isalpha(ch)`', '`std::isnum(ch)`', '`std::stoi(ch)`'], ans: 0, exp: '`<cctype>` 提供的标准函数名为 `std::isdigit`。' }
          ],
          [
            {
              tag: '文本统计',
              title: 'char_word_stats.cpp（统计句子中的字母、数字、空格与单词个数）',
              desc: '结合 `<cctype>` 字符判别函数和 `inWord` 状态标记一次扫描完成统计。',
              code: String.raw`#include <cctype>
#include <iostream>
#include <string>
int main() {
    std::string line = "C++ 2026 is super fast!";
    int letters = 0, digits = 0, words = 0;
    bool inWord = false;
    for (unsigned char ch : line) {
        if (std::isalpha(ch)) ++letters;
        if (std::isdigit(ch)) ++digits;
        if (std::isspace(ch)) inWord = false;
        else if (!inWord) { ++words; inWord = true; }
    }
    std::cout << "字母=" << letters << ", 数字=" << digits << ", 单词=" << words << "\n";
    return 0;
}`,
              output: `字母=12, 数字=4, 单词=5`
            }
          ]
        )
      ])
    ]
  });
})();
