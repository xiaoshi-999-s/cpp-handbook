// 第8章 编译预处理 / 第9章 结构体、枚举类型和链表 / 第10章 类和对象
(function () {
  const { registerChapter, S, L, T } = window.CPP_BOOK;

  // ==================== 第8章 编译预处理 ====================
  registerChapter({
    id: 'ch8',
    title: '第8章 编译预处理',
    desc: '头文件包含 #include、宏定义 #define/#undef 与条件编译命令。',
    sections: [
      L('t8-1', '8.1', '#include 命令',
        '在编译之前将指定头文件的全部文本原封不动地插入到 `#include` 所在位置。',
        [
          '预处理命令均以 ==`#` 开头==、在 ==编译之前== 由预处理器处理，末尾 ==绝不加分号 `;`==。',
          '==`#include <文件名>`== 直接搜索系统标准库目录；==`#include "文件名"`== 先搜索当前源文件所在目录，找不到再搜系统目录。'
        ],
        {
          title: 'include_guard.cpp（标准库与自定义头文件示意）',
          code: String.raw`#include <iostream> // 系统标准头文件用 <>
// #include "mymath.h" // 自定义头文件用 ""
int main() {
    std::cout << "#include 本质是编译前的纯文本展开\n";
    return 0;
}`,
          output: `#include 本质是编译前的纯文本展开`
        },
        [
          ['特殊提醒', '头文件重复包含问题', '多个 `.h` 互相包含会导致结构体/类重定义报错，必须在头文件顶部加 ==`#pragma once`== 或 `#ifndef ... #define ... #endif` 保护！']
        ],
        [
          { q: '`#include "utils.h"` 与 `#include <utils.h>` 的主要区别在于？', opts: ['前者支持 C++，后者只支持 C', '双引号优先在当前项目目录查找，尖括号直接查找系统库目录', '前者末尾需要加分号', '毫无区别'], ans: 1, exp: '自定义头文件推荐用双引号 `""`，标准库头文件用尖括号 `<>`。' },
          { q: '编译预处理命令是在程序的哪个阶段执行的？', opts: ['运行期', '链接期', '编译之前', '汇编之后'], ans: 2, exp: '预处理是翻译管线的第一步，发生在正式词法语法编译之前。' }
        ]
      ),

      S('s8-2', '8.2', '#define 和 #undef 命令', [
        T('t8-2-1', '8.2.1', '不带参数的宏',
          '用一个简短符号名代表一串常量或文本，预处理时做机械字符替换。',
          [
            '格式：==`#define 宏名 替换文本`==（惯用全大写，如 `#define PI 3.14159`），==末尾不能加分号==！',
            '宏只做 ==纯文本替换、不做类型检查、不分配内存==；现代 C++ 更推荐用 `constexpr` 常量替代。'
          ],
          {
            title: 'macro_obj.cpp（无参宏与 constexpr 对比）',
            code: String.raw`#include <iostream>
#define MAX_SCORE 100
int main() {
    std::cout << "满分 = " << MAX_SCORE << "\n";
    return 0;
}`,
            output: `满分 = 100`
          },
          [
            ['极易踩坑', '`#define PI 3.14;` 末尾误加分号', '若多写分号，表达式 `2 * PI * r` 会被替换成 `2 * 3.14; * r` 直接编译报错！']
          ],
          [
            { q: '若写了 `#define N 10;`，则 `int x = N + 1;` 预处理后变成？', opts: ['`int x = 11;`', '`int x = 10; + 1;`（语法错误）', '`int x = 10 + 1;`', '自动忽略分号'], ans: 1, exp: '预处理器机械照搬替换文本中的所有字符（包括误加的分号）。' },
            { q: '现代 C++ 中比 `#define PI 3.14` 更安全、有类型检查的写法是？', opts: ['`constexpr double PI = 3.14;`', '`int PI = 3.14;`', '`#include 3.14`', '`#undef PI`'], ans: 0, exp: '`constexpr` 具备类型安全与作用域保护。' }
          ]
        ),
        T('t8-2-2', '8.2.2', '带参数的宏',
          '外形类似函数调用的文本替换模板，展开时极易因缺少括号产生优先级陷阱。',
          [
            '语法：`#define SQ(x) ((x) * (x))` —— 注意 ==宏名与左括号 `(` 之间绝对不能有空格==！',
            '铁律：替换体中的 ==每个参数和整个表达式外层都必须套上小括号==，否则 `SQ(2 + 3)` 展开为 `2 + 3 * 2 + 3 = 11` 而非 `25`！'
          ],
          {
            title: 'macro_func.cpp（带括号的安全宏写法）',
            code: String.raw`#include <iostream>
#define SAFE_SQ(x) ((x) * (x))
int main() {
    std::cout << "SAFE_SQ(2+3) = " << SAFE_SQ(2 + 3) << "\n";
    return 0;
}`,
            output: `SAFE_SQ(2+3) = 25`
          },
          [
            ['经典对比', '带参宏 vs `inline` 内联函数', '带参宏传 `++i` 会被展开成 `((++i)*(++i))` 导致==副作用执行两次==；`inline` 函数实参只算一次且有类型检查，应优先使用 `inline`！']
          ],
          [
            { q: '已知 `#define MUL(a, b) a * b`，则 `MUL(2 + 1, 3 + 1)` 的展开计算结果是？', opts: ['`12`', '`6`', '`9`', '`7`'], ans: 1, exp: '直接替换成 `2 + 1 * 3 + 1 = 2 + 3 + 1 = 6`！' },
            { q: '带参数宏定义 `#define ADD (a, b) ((a)+(b))` 错在哪里？', opts: ['括号太多', '宏名 `ADD` 与 `(` 之间多了一个空格', '末尾少了分号', '不能用大写'], ans: 1, exp: '有空格会被当作无参宏 `ADD`，替换文本变成 `(a, b) ((a)+(b))`。' }
          ]
        ),
        T('t8-2-3', '8.2.3', '#undef 命令',
          '提前终止某个已定义宏的作用范围，允许后续重新定义或避免污染下方代码。',
          [
            '宏默认从 `#define` 处一直有效到文件末尾；使用 ==`#undef 宏名`== 即可立即取消该宏定义。',
            '常用于限制局部临时宏的作用范围，或在重新定义同名宏前消除重定义警告。'
          ],
          {
            title: 'undef_demo.cpp（限定宏的有效范围）',
            code: String.raw`#include <iostream>
#define VER 1
int main() {
    std::cout << "第一阶段 VER=" << VER << "\n";
#undef VER
#define VER 2
    std::cout << "重新定义后 VER=" << VER << "\n";
    return 0;
}`,
            output: `第一阶段 VER=1
重新定义后 VER=2`
          },
          [
            ['小提示', '`#undef` 对未定义宏安全吗？', '如果 `#undef` 的宏本身就不存在，预处理器会静默忽略，==不会报错==。']
          ],
          [
            { q: '`#undef PI` 命令的作用是？', opts: ['将 `PI` 设为 0', '取消之前用 `#define` 定义的宏 `PI`', '删除 `PI` 所在的头文件', '输出 `PI` 的值'], ans: 1, exp: '`#undef` 专门用于撤销已存在的宏名定义。' },
            { q: '不使用 `#undef` 时，`#define` 定义的宏有效范围通常是？', opts: ['仅当前函数内', '从定义行开始到当前源文件末尾', '仅下一行', '只在 `main` 里'], ans: 1, exp: '宏不遵守 `{}` 块作用域，默认持续到文件结尾或遇到 `#undef`。' }
          ]
        )
      ]),

      L('t8-3', '8.3', '条件编译命令',
        '在预处理阶段按条件决定保留或丢弃某段源码，常用于头文件防重包含、跨平台适配与调试开关。',
        [
          '核心指令：==`#ifdef` / `#ifndef` / `#if` / `#else` / `#elif` / `#endif`==（必须以 `#endif` 配对结束）。',
          '==头文件保护三件套==：`#ifndef MY_H` → `#define MY_H` → 内容 → `#endif`（或简洁写法 ==`#pragma once`==）。',
          '调试日志开关：通过 `#ifdef DEBUG` 控制调试打印，发布时去掉 `DEBUG` 宏即可 ==零运行开销== 彻底移除调试代码！'
        ],
        {
          title: 'cond_compile.cpp（调试开关与 #if 0 屏蔽代码）',
          code: String.raw`#include <iostream>
#define DEBUG_MODE
int main() {
#ifdef DEBUG_MODE
    std::cout << "[DEBUG] 调试模式已开启\n";
#else
    std::cout << "[RELEASE] 正式发布模式\n";
#endif
    return 0;
}`,
          output: `[DEBUG] 调试模式已开启`
        },
        [
          ['关键区别', '`#if` 条件编译 vs 普通 `if` 语句', '普通 `if` 两个分支都会编译进可执行文件、==运行时==决定走哪边；`#if` 在==编译前==就把未选中的分支整段删掉，甚至不编译该分支！']
        ],
        [
          { q: '头文件中最经典防止重复包含的预处理保护结构是？', opts: ['`if (!included)`', '`#ifndef HEADER_H ... #define HEADER_H ... #endif`', '`#undef HEADER_H`', '`try ... catch`'], ans: 1, exp: '首次包含时宏未定义，定义宏并保留内容；二次包含时宏已存在，整段直接跳过。' },
          { q: '每个 `#ifdef` 条件编译块最后必须以哪条命令闭合？', opts: ['`}`', '`#end`', '`#endif`', '`break;`'], ans: 2, exp: '所有 `#if` / `#ifdef` / `#ifndef` 都必须配对一个 `#endif`。' }
        ]
      )
    ]
  });

  // ==================== 第9章 结构体、枚举类型和链表 ====================
  registerChapter({
    id: 'ch9',
    title: '第9章 结构体、枚举类型和链表',
    desc: '复合数据类型 struct、枚举 enum 与动态单链表（带/不带头结点）核心操作。',
    sections: [
      S('s9-1', '9.1', '结构体', [
        T('t9-1-1', '9.1.1', '结构体类型的定义',
          '把不同类型但逻辑相关的数据打包成一个自定义新类型（如学生信息含学号、姓名、成绩）。',
          [
            '定义语法：`struct 结构体名 { 成员列表 };` —— 注意 ==右花括号 `}` 后面必须有分号 `;`==！',
            '定义结构体类型本身 ==只声明蓝图，不分配内存==；创建变量后才真正占用内存（遵循 ==内存对齐 Padding 规则==，总大小为最大成员对齐数的整数倍）。'
          ],
          {
            title: 'struct_def.cpp（定义结构体与查看内存对齐大小）',
            code: String.raw`#include <iostream>
#include <string>
struct Student {
    int id;
    std::string name;
    double score;
}; // 末尾分号切勿遗漏！

struct AlignDemo { char a; int b; }; // 1B + 3B填充 + 4B = 8B

int main() {
    std::cout << "sizeof(AlignDemo) = " << sizeof(AlignDemo) << "B\n";
    return 0;
}`,
            output: `sizeof(AlignDemo) = 8B`
          },
          [
            ['结构对比', 'C++ 中 `struct` vs `class`', 'C++ 的 `struct` 也可以写成员函数和构造函数，唯一默认区别：==`struct` 默认成员为 `public`，`class` 默认为 `private`==。']
          ],
          [
            { q: '定义结构体 `struct A { char c; int x; };`（`int` 占 4B），考虑内存对齐后 `sizeof(A)` 通常为？', opts: ['`5`', '`8`', '`4`', '`6`'], ans: 1, exp: '`int` 须 4 字节对齐，故 `char` 后补 3 字节填充，总大小为 `1 + 3 + 4 = 8` 字节。' },
            { q: '定义结构体类型 `struct Point { int x; int y; }` 时最常见的语法漏写是？', opts: ['成员之间用逗号', '右花括号 `}` 末尾漏加分号 `;`', '结构体名必须小写', '只能包含相同类型成员'], ans: 1, exp: '结构体和类定义结束的 `}` 后必须紧跟分号 `;`。' }
          ]
        ),
        T('t9-1-2', '9.1.2', '结构体变量的定义',
          '依据已定义的结构体类型在栈或堆上创建具体实体变量并初始化。',
          [
            '在 C++ 中定义结构体变量可直接写 ==`Student s1;`==（无需像 C 语言那样每次都写 `struct Student s1;`）。',
            '初始化支持按成员顺序花括号列表：`Student s1 = {101, "Tom", 95.5};`（未写全的成员自动零初始化）。'
          ],
          {
            title: 'struct_var.cpp（创建与初始化结构体变量）',
            code: String.raw`#include <iostream>
#include <string>
struct Point { double x = 0, y = 0; }; // C++11 支持类内默认初值

int main() {
    Point p1{3.0, 4.0};
    Point p2; // 自动使用默认初值 (0, 0)
    std::cout << "p1=(" << p1.x << "," << p1.y << "), p2=(" << p2.x << "," << p2.y << ")\n";
    return 0;
}`,
            output: `p1=(3,4), p2=(0,0)`
          },
          [
            ['便捷特性', '同类结构体变量可直接整体赋值', '与原生数组不同，两个同类型结构体变量可以 ==直接写 `p2 = p1;`== 完成逐成员拷贝（无需逐个字段手写赋值）！']
          ],
          [
            { q: '设 `Point p1{1, 2}, p2;`，以下操作合法的是？', opts: ['`p2 = p1;`', '`p1 + p2;`（未重载）', '`cout << p1;`（未重载）', '`p1 == p2;`（C++17 未重载）'], ans: 0, exp: '编译器默认为同类型结构体提供逐成员整体赋值 `=`，但不会自动提供 `+` 或 `<<`。' },
            { q: '结构体变量 `s` 什么时候才会真正占用内存空间？', opts: ['仅写完 `struct S { ... };` 时', '定义结构体变量 `S s;` 时', '写注释时', '永远不占内存'], ans: 1, exp: '结构体类型定义仅是模板蓝图，声明变量实例时才分配内存。' }
          ]
        ),
        T('t9-1-3', '9.1.3', '结构体变量的使用',
          '通过成员运算符 `.` 和指向运算符 `->` 访问结构体字段，传参推荐使用 `const T&`。',
          [
            '结构体变量或引用访问成员用 ==点号 `s.score`==；结构体指针访问成员用 ==箭头 `ps->score`==（等价于 `(*ps).score`）。',
            '结构体传给函数时，因体积可能较大，只读优先传 ==`const Student& s`==，需修改传 ==`Student& s`==。'
          ],
          {
            title: 'struct_use.cpp（点号与箭头访成员及引用传参）',
            code: String.raw`#include <iostream>
#include <string>
struct Book { std::string title; double price; };

void discount(Book& b, double rate) { b.price *= rate; }

int main() {
    Book bk{"C++ Primer", 100.0};
    Book* p = &bk;
    discount(bk, 0.8);
    std::cout << p->title << " 折后价: " << p->price << "\n";
    return 0;
}`,
            output: `C++ Primer 折后价: 80`
          },
          [
            ['优先级坑', '`*p.price` 为什么会编译报错？', '点运算符 `.` 的优先级高于 `*`，`*p.price` 会被当成 `*(p.price)`！必须写成 ==`p->price`== 或 `(*p).price`。']
          ],
          [
            { q: '已知 `Book bk, *p = &bk;`，下列访问 `price` 成员的写法**错误**的是？', opts: ['`bk.price`', '`p->price`', '`(*p).price`', '`*p.price`'], ans: 3, exp: '`.` 优先级高于 `*`，`*p.price` 试图对指针 `p` 直接用 `.`，语法错误。' },
            { q: '嵌套结构体 `struct Line { Point start, end; };` 访问起点 `x` 坐标应写？', opts: ['`line.x`', '`line.start.x`', '`line->start->x`', '`Point.x`'], ans: 1, exp: '逐级使用成员运算符 `.` 深入访问即可。' }
          ]
        ),
        T('t9-1-4', '9.1.4', '结构体数组',
          '每个数组元素都是一个结构体变量，用来整齐管理成批记录（如全班学生花名册）。',
          [
            '定义：`Student cls[3] = {{1, "A", 90}, {2, "B", 85}, {3, "C", 98}};`。',
            '访问第 `i` 个元素的字段：==`cls[i].score`==；结合 `std::sort` 或循环可轻松按成绩排序全班记录！'
          ],
          {
            title: 'struct_arr.cpp（结构体数组找最高分学生）',
            code: String.raw`#include <iostream>
#include <string>
struct Student { std::string name; int score; };

int main() {
    Student cls[3] = {{"Tom", 82}, {"Alice", 96}, {"Bob", 89}};
    int best = 0;
    for (int i = 1; i < 3; ++i)
        if (cls[i].score > cls[best].score) best = i;
    std::cout << "第一名: " << cls[best].name << " (" << cls[best].score << ")\n";
    return 0;
}`,
            output: `第一名: Alice (96)`
          },
          [
            ['交换技巧', '排序时直接交换整条结构体记录', '`std::swap(cls[i], cls[j])` 可一次性把姓名和成绩整条记录一起交换，绝不会发生“成绩换了名字没换”的错位 Bug！']
          ],
          [
            { q: '若 `Student cls[5];`，访问第 3 位同学（下标 2）的姓名成员应写？', opts: ['`cls.name[2]`', '`cls[2].name`', '`cls[3].name`', '`cls->name[2]`'], ans: 1, exp: '先通过下标 `[2]` 取出第 3 个结构体对象，再用 `.name` 取其字段。' },
            { q: '若 `Student* p = cls;`，访问下一位同学 `cls[1]` 的成绩可写？', opts: ['`(p + 1)->score`', '`p.score + 1`', '`*p + 1.score`', '`p->score + 1`'], ans: 0, exp: '`p + 1` 跳过一个完整 `Student` 大小指向 `cls[1]`，再用 `->score` 取成绩。' }
          ]
        )
      ]),

      S('s9-2', '9.2', '枚举类型', [
        T('t9-2-1', '9.2.1', '枚举类型的定义',
          '为一组有限的离散整型常量赋予见名知意的符号名（如星期、方向、状态码）。',
          [
            '传统枚举：`enum Color { RED, GREEN, BLUE };` —— 默认从 ==`0` 开始依次加 1==；若中途指定某值（如 `GREEN = 5`），则其后一项自动递增为 ==`6`==。',
            'C++11 推荐强类型枚举 ==`enum class Color { Red, Green };`==，防命名冲突且禁止隐式变 `int`！'
          ],
          {
            title: 'enum_def.cpp（默认递增与显式赋值规则）',
            code: String.raw`#include <iostream>
enum Day { MON = 1, TUE, WED = 10, THU }; // 1, 2, 10, 11
enum class Status { Ok, Fail };            // C++11 强类型枚举

int main() {
    std::cout << "TUE=" << TUE << ", THU=" << THU << "\n";
    Status s = Status::Ok;
    std::cout << "Status::Ok=" << static_cast<int>(s) << "\n";
    return 0;
}`,
            output: `TUE=2, THU=11
Status::Ok=0`
          },
          [
            ['现代辨析', '传统 `enum` vs C++11 `enum class`', '传统 `enum` 的枚举项会==暴露到外层作用域==且自动转为 `int`；`enum class` 必须加作用域前缀 `Status::Ok` 且==不会悄悄变成整数==，更安全。']
          ],
          [
            { q: '定义 `enum E { A, B = 5, C, D };`，枚举常量 `A` 和 `C` 的整数值分别是？', opts: ['`1` 和 `6`', '`0` 和 `6`', '`0` 和 `2`', '`4` 和 `6`'], ans: 1, exp: '首项默认 `0`，`B = 5` 后 `C` 自动加 1 变成 `6`。' },
            { q: '下列关于枚举常量的说法，正确的是？', opts: ['可以在运行期执行 `RED = 10;` 修改枚举常量值', '枚举常量是编译期整型常量，不能被重新赋值', '枚举项可以是小数 `3.14`', '定义末尾不需要分号'], ans: 1, exp: '枚举值是只读整型常量，不可修改，末尾须加分号。' }
          ]
        ),
        T('t9-2-2', '9.2.2', '枚举变量的定义',
          '声明枚举类型的变量并在 `switch` 或状态机中清晰表达业务逻辑。',
          [
            '枚举变量只能直接赋值为 ==同类型的枚举常量==（如 `Color c = RED;`），==不能把普通整数 `1` 直接赋给枚举变量==（需强转）。',
            '枚举变量非常适合与 `switch` 配合使用，代码自解释能力极强。'
          ],
          {
            title: 'enum_var.cpp（枚举变量配合 switch 处理状态）',
            code: String.raw`#include <iostream>
enum class Dir { Up, Down, Left, Right };

int main() {
    Dir d = Dir::Right;
    switch (d) {
        case Dir::Up:    std::cout << "向上\n"; break;
        case Dir::Right: std::cout << "向右\n"; break;
        default:         std::cout << "其他方向\n"; break;
    }
    return 0;
}`,
            output: `向右`
          },
          [
            ['类型安全', '枚举 → `int` vs `int` → 枚举', '传统枚举变量可隐式转为 `int` 参与输出或比较，但反过来把 `int` 赋给枚举变量在 C++ 中是==严格禁止编译报错==的！']
          ],
          [
            { q: '设 `enum Color { RED, GREEN }; Color c;`，以下赋值在 C++ 中合法的是？', opts: ['`c = 0;`', '`c = RED;`', '`c = "RED";`', '`RED = GREEN;`'], ans: 1, exp: 'C++ 禁止直接把整数 `0` 赋给枚举变量，只能赋同类型枚举值或显式强转。' },
            { q: '用 `enum` 替代魔法数字 `0, 1, 2` 的核心好处是？', opts: ['减少内存到 0 字节', '提高代码可读性与编译期类型约束', '运行速度提升 10 倍', '自动支持字符串输出'], ans: 1, exp: '枚举将离散状态命名化，既可读又减少错传非法数字的风险。' }
          ]
        )
      ]),

      S('s9-3', '9.3', '链表', [
        T('t9-3-1', '9.3.1', '链表的定义',
          '通过指针将堆上分散的节点串联成线性序列，插入/删除只需改指针，无需整体挪动元素。',
          [
            '单链表节点定义：包含 ==数据域 `data`== 和 ==指向下一个同类节点的指针域 `Node* next`==（自引用结构体必须用指针！）。',
            '尾节点的 `next` 恒为 ==`nullptr`==，作为遍历停止的标志。'
          ],
          {
            title: 'list_node.cpp（定义单链表节点并手工串联 2 个节点）',
            code: String.raw`#include <iostream>
struct Node {
    int data;
    Node* next;
};
int main() {
    Node* n1 = new Node{10, nullptr};
    Node* n2 = new Node{20, nullptr};
    n1->next = n2;
    for (Node* p = n1; p != nullptr; p = p->next) std::cout << p->data << " -> ";
    std::cout << "nullptr\n";
    delete n2; delete n1;
    return 0;
}`,
            output: `10 -> 20 -> nullptr`
          },
          [
            ['结构对比', '单链表 vs 数组', '数组支持 ==$O(1)$ 随机下标访问==，但中间插删需 $O(n)$ 搬元素；链表中间已知位置插删只需 ==$O(1)$ 改指针==，但按序号查找必须从头顺藤摸瓜 $O(n)$。']
          ],
          [
            { q: '链表结构体 `struct Node` 中指向下一节点的成员必须写成？', opts: ['`Node next;`', '`Node* next;`', '`int next;`', '`Node& next;`'], ans: 1, exp: '若直接写 `Node next;` 会导致大小无限递归无法编译，必须用指针 `Node*`。' },
            { q: '单链表最后一个节点（尾节点）的 `next` 指针值是？', opts: ['指向头节点', '`nullptr`', '指向自己', '未初始化'], ans: 1, exp: '普通单链表尾节点的 `next` 置为 `nullptr` 标示链表终点。' }
          ]
        ),
        T('t9-3-2', '9.3.2', '返回指针的函数',
          '函数返回值类型为 `T*`（指针函数），常用于在链表中创建新节点或查找返回目标节点地址。',
          [
            '语法：`Node* findNode(Node* head, int target)` —— 找不到返回 `nullptr`，找到返回节点指针。',
            '铁律：==绝不能返回函数内普通局部栈变量的地址==（函数返回即销毁成悬空指针！），只能返回 ==`new` 堆地址、传入参数地址或 `static`/全局地址==！'
          ],
          {
            title: 'return_ptr.cpp（返回新分配节点指针与查找返回节点地址）',
            code: String.raw`#include <iostream>
struct Node { int data; Node* next; };

Node* createNode(int val) {
    return new Node{val, nullptr}; // 堆内存跨函数存活，可安全返回！
}
int main() {
    Node* p = createNode(88);
    std::cout << "新节点数据 = " << p->data << "\n";
    delete p;
    return 0;
}`,
            output: `新节点数据 = 88`
          },
          [
            ['名字极易混', '指针函数 `int* f()` vs 函数指针 `int (*f)()`', '==无括号 `int* f()`== 是**返回指针的函数**（本质是函数）；==有括号 `int (*f)()`== 是**指向函数的指针**（本质是指针变量）！']
          ],
          [
            { q: '以下哪种内存的地址**绝不可以**由指针函数安全返回给外部使用？', opts: ['用 `new` 动态申请的堆内存', '形参传入的外部数组元素地址', '函数体内定义的普通局部变量地址', '全局变量地址'], ans: 2, exp: '普通局部变量在函数返回瞬间随栈帧销毁，返回其地址会造成悬空指针。' },
            { q: '声明 `Node* search(Node* head, int key);` 表示 `search` 是？', opts: ['指向函数的指针', '返回 `Node*` 指针的普通函数', '结构体数组', '空类型函数'], ans: 1, exp: '`search` 先与 `()` 结合说明它是函数，返回类型为 `Node*`。' }
          ]
        ),
        T('t9-3-3', '9.3.3', '不带头结点的单链表及其常用算法',
          '头指针 `head` 直接指向第一个数据节点（空表时 `head == nullptr`），首节点增删需特殊判断。',
          [
            '==头插法==：`node->next = head; head = node;`（会改变外部 `head` 指向，因此传参需用 ==`Node*& head`== 或返回新 `head`！）。',
            '删除首节点时必须单独更新 `head = head->next`，其余中间节点用前驱 `prev->next = cur->next;` 并 `delete cur;`。'
          ],
          {
            title: 'list_no_dummy.cpp（不带头结点链表的头插、遍历与全表释放）',
            code: String.raw`#include <iostream>
struct Node { int data; Node* next; };

void pushFront(Node*& head, int val) {
    head = new Node{val, head}; // 新节点指向旧头，再更新 head
}
int main() {
    Node* head = nullptr;
    pushFront(head, 10); pushFront(head, 20); pushFront(head, 30);
    for (Node* p = head; p; p = p->next) std::cout << p->data << " ";
    std::cout << "\n";
    // 安全释放整条链表：先存 next 再 delete 当前节点！
    while (head) { Node* tmp = head; head = head->next; delete tmp; }
    return 0;
}`,
            output: `30 20 10 `
          },
          [
            ['致命顺序', '插入与释放链表时的指针修改顺序', '① 节点后插必须先连后断：先 `newNode->next = p->next;` 再 `p->next = newNode;`；② 释放整表必须先存 `next` 再 `delete` 当前节点，绝不能 `delete p; p = p->next;`！']
          ],
          [
            { q: '在节点 `p` 之后插入新节点 `s`，正确的两步顺序是？', opts: ['`p->next = s; s->next = p->next;`', '`s->next = p->next; p->next = s;`', '`s = p->next; p = s;`', '顺序无所谓'], ans: 1, exp: '必须先把 `s->next` 接住后面的链，再把 `p->next` 改指 `s`，否则后半段链表直接丢失！' },
            { q: '不带头结点的单链表为空表的判定条件是？', opts: ['`head->next == nullptr`', '`head == nullptr`', '`head->data == 0`', '`sizeof(head) == 0`'], ans: 1, exp: '无虚拟头结点时，`head` 直接指向首元素，故空表即 `head == nullptr`。' }
          ]
        ),
        T('t9-3-4', '9.3.4', '带头结点的单链表及其常用算法',
          '在链表最前面放一个不存业务数据的哨兵头结点（Dummy Head），彻底统一首节点与中间节点的所有增删逻辑！',
          [
            '空表判定变为 ==`dummy->next == nullptr`==，`head` 指针本身永远不为空、永远不需要修改。',
            '无论删除/插入第 1 个节点还是第 `k` 个节点，都一定存在前驱节点 `prev`，==彻底消灭特判逻辑==！'
          ],
          {
            title: 'list_dummy.cpp（带头结点单链表的统一尾插与按值删除）',
            code: String.raw`#include <iostream>
struct Node { int data; Node* next; };

void removeVal(Node* dummy, int target) {
    Node* prev = dummy;
    while (prev->next) {
        if (prev->next->data == target) {
            Node* del = prev->next;
            prev->next = del->next; // 哪怕删首元素也完全同一套代码！
            delete del;
            return;
        }
        prev = prev->next;
    }
}
int main() {
    Node dummy{0, new Node{10, new Node{20, new Node{30, nullptr}}}};
    removeVal(&dummy, 10); // 删除第一个真实元素无需特判！
    for (Node* p = dummy.next; p; p = p->next) std::cout << p->data << " ";
    std::cout << "\n";
    while (dummy.next) { Node* t = dummy.next; dummy.next = t->next; delete t; }
    return 0;
}`,
            output: `20 30 `
          },
          [
            ['核心优势', '带头结点 vs 不带头结点', '带头结点多花 1 个微小哨兵节点空间，却换来==插入和删除第一元素无需修改 `head` 指针、逻辑高度统一==的巨大工程便利！']
          ],
          [
            { q: '带头结点的单链表（头指针 `head` 指向哨兵头结点）为空表的判断条件是？', opts: ['`head == nullptr`', '`head->next == nullptr`', '`head->data == 0`', '`head->next == head`'], ans: 1, exp: '哨兵头结点始终存在，其 `next` 为空说明后面没有任何真实数据节点。' },
            { q: '单链表引入头结点的最主要目的是？', opts: ['加快随机下标访问速度', '使首元素与其他位置元素的插入/删除操作逻辑统一', '减少内存占用', '使链表自动排序'], ans: 1, exp: '头结点为第 1 个数据节点提供了恒定的前驱节点，消除了边界特判。' }
          ],
          [
            {
              tag: '链表反转',
              title: 'list_reverse.cpp（三指针迭代法 O(n) 原地反转单链表）',
              desc: '维护 `prev`、`cur`、`next` 三个指针，逐节点把 `cur->next` 反向指向 `prev`，空间复杂度仅 $O(1)$！',
              code: String.raw`#include <iostream>
struct Node { int data; Node* next; };

Node* reverseList(Node* head) {
    Node *prev = nullptr, *cur = head;
    while (cur != nullptr) {
        Node* nxt = cur->next; // 1. 先保存下一节点防止断链！
        cur->next = prev;      // 2. 当前节点指针翻转指向前驱
        prev = cur;            // 3. prev 与 cur 同步后移一格
        cur = nxt;
    }
    return prev; // 循环结束时 prev 即新的头节点
}
int main() {
    Node* head = new Node{1, new Node{2, new Node{3, nullptr}}};
    head = reverseList(head);
    for (Node* p = head; p; p = p->next) std::cout << p->data << " -> ";
    std::cout << "nullptr\n";
    while (head) { Node* t = head; head = head->next; delete t; }
    return 0;
}`,
              output: `3 -> 2 -> 1 -> nullptr`
            },
            {
              tag: '链表完整操作',
              title: 'list_crud_full.cpp（带头结点单链表：尾插建表 + 按位插入 + 查找）',
              desc: '演示尾指针 `tail` 保持 $O(1)$ 尾插顺序建表、以及在任意位置 `pos` 插入新节点的标准写法。',
              code: String.raw`#include <iostream>
struct Node { int data; Node* next; };

void insertAt(Node* dummy, int pos, int val) {
    Node* prev = dummy;
    for (int i = 0; i < pos && prev->next; ++i) prev = prev->next;
    prev->next = new Node{val, prev->next};
}
int main() {
    Node dummy{0, nullptr};
    Node* tail = &dummy;
    for (int v : {10, 20, 40}) { tail->next = new Node{v, nullptr}; tail = tail->next; }
    insertAt(&dummy, 2, 30); // 在下标 2 处插入 30
    for (Node* p = dummy.next; p; p = p->next) std::cout << p->data << " ";
    std::cout << "\n";
    while (dummy.next) { Node* t = dummy.next; dummy.next = t->next; delete t; }
    return 0;
}`,
              output: `10 20 30 40 `
            }
          ]
        )
      ])
    ]
  });

  // ==================== 第10章 类和对象 ====================
  registerChapter({
    id: 'ch10',
    title: '第10章 类和对象',
    desc: '面向对象封装、构造/拷贝/析构生命周期、this 指针、静态成员与友元机制。',
    sections: [
      S('s10-1', '10.1', '类和对象的定义', [
        T('t10-1-1', '10.1.1', '面向对象编程',
          '以“对象”为核心组织程序，把数据（属性）与操作数据的函数（行为）绑定为整体。',
          [
            '面向对象编程（OOP）三大核心特征：==封装（Encapsulation）、继承（Inheritance）、多态（Polymorphism）==。',
            '类（Class）是抽象的设计图纸；对象（Object）是根据图纸在内存中造出来的具体实例。'
          ],
          {
            title: 'oop_intro.cpp（把数据与操作封装进 Rect 对象）',
            code: String.raw`#include <iostream>
class Rect {
    double w_, h_;
public:
    Rect(double w, double h) : w_(w), h_(h) {}
    double area() const { return w_ * h_; }
};
int main() {
    Rect r(3.0, 4.0);
    std::cout << "面积 = " << r.area() << "\n";
    return 0;
}`,
            output: `面积 = 12`
          },
          [
            ['思维对比', '面向过程 vs 面向对象', '面向过程围绕==“步骤/函数”==拆解流程；面向对象围绕==“对象职责与协作”==建模，大型工程更易维护和扩展。']
          ],
          [
            { q: '面向对象程序设计的三大基本特征是？', opts: ['顺序、分支、循环', '封装、继承、多态', '指针、数组、函数', '编译、链接、运行'], ans: 1, exp: '封装、继承、多态是 OOP 的三大支柱。' },
            { q: '“类”与“对象”的关系最贴切的类比是？', opts: ['汽车与方向盘', '建筑设计图纸与按图建成的具体房子', 'CPU 与内存', '头文件与注释'], ans: 1, exp: '类是抽象类型模板，对象是类实例化后占内存的具体实体。' }
          ]
        ),
        T('t10-1-2', '10.1.2', '封装和数据隐藏',
          '通过访问控制符隐藏内部敏感数据，仅暴露安全受控的公有接口给外界操作。',
          [
            '三大访问权限：==`public`==（类内外均可访问）、==`private`==（仅类内部成员与友元可访问）、==`protected`==（类内及派生子类可访问）。',
            '数据隐藏的工程意义：在公有 `setAge()` 中可做合法性校验，防止外部随意改成 `-50` 破坏对象状态！'
          ],
          {
            title: 'encapsulation.cpp（私有数据 + 受控公有接口校验）',
            code: String.raw`#include <iostream>
class BankAccount {
private:
    double balance_ = 0.0; // 隐藏余额，防止外部直接乱改
public:
    void deposit(double amt) { if (amt > 0) balance_ += amt; }
    double balance() const { return balance_; }
};
int main() {
    BankAccount acc;
    acc.deposit(500); acc.deposit(-100); // 非法负数被自动拦截！
    std::cout << "安全余额 = " << acc.balance() << "\n";
    return 0;
}`,
            output: `安全余额 = 500`
          },
          [
            ['默认权限', '`class` 没写访问控制符时默认是什么？', '`class` 内成员默认全是 ==`private`==；`struct` 默认全是 ==`public`==。']
          ],
          [
            { q: '在 `class A { int x; };` 中，数据成员 `x` 的默认访问权限是？', opts: ['`public`', '`private`', '`protected`', '`static`'], ans: 1, exp: '`class` 关键字定义的类成员默认访问权限为 `private`。' },
            { q: '类外部普通函数可以直接访问类的哪种权限成员？', opts: ['`private`', '`protected`', '`public`', '全都可以'], ans: 2, exp: '类外只能访问 `public` 接口（除非被声明为友元）。' }
          ]
        ),
        T('t10-1-3', '10.1.3', '定义类',
          '掌握类体定义语法与“类内声明、类外用 `类名::函数名` 实现”的标准工程写法。',
          [
            '类体结尾右花括号后 ==必须加分号 `;`==。',
            '类外定义成员函数必须带作用域限定符 ==`返回类型 类名::函数名(形参)`==，否则编译器会当成普通全局函数！'
          ],
          {
            title: 'class_def.cpp（类内声明、类外作用域实现）',
            code: String.raw`#include <iostream>
class Circle {
    double r_;
public:
    void setR(double r);
    double area() const;
};
void Circle::setR(double r) { r_ = r; }
double Circle::area() const { return 3.14 * r_ * r_; }

int main() {
    Circle c; c.setR(2.0);
    std::cout << "圆面积 = " << c.area() << "\n";
    return 0;
}`,
            output: `圆面积 = 12.56`
          },
          [
            ['语法细节', '`const` 成员函数类外实现别漏 `const`', '类内声明了 `double area() const;`，类外实现头部也 ==必须同样写上 `const`==，否则签名不匹配直接报错！']
          ],
          [
            { q: '在类外定义类 `Dog` 的成员函数 `void bark()`，函数头必须写成？', opts: ['`void bark()`', '`void Dog.bark()`', '`void Dog::bark()`', '`Dog void bark()`'], ans: 2, exp: '必须用 `类名::成员名` 标明该函数属于 `Dog` 类作用域。' },
            { q: '如果类内声明了 `int get() const;`，类外实现写成 `int A::get() { return x; }` 会？', opts: ['正常运行', '编译报错（函数签名不一致）', '自动补上 `const`', '运行崩溃'], ans: 1, exp: '尾部 `const` 是成员函数签名的一部分，声明与实现必须完全一致。' }
          ]
        ),
        T('t10-1-4', '10.1.4', '关于数据成员和成员函数的说明',
          '理解常成员函数 `const`、类内成员默认初值与成员间互访规则。',
          [
            '成员函数尾部加 ==`const`==（常成员函数）：承诺不修改普通数据成员；==`const` 对象只能调用 `const` 成员函数==！',
            '成员函数内部可直接访问本类所有 `private`/`public` 数据成员，无需写对象名前缀。'
          ],
          {
            title: 'const_member.cpp（const 对象与常成员函数）',
            code: String.raw`#include <iostream>
class Counter {
    int val_ = 10;
public:
    int get() const { return val_; } // 只读查询加 const
    void inc() { ++val_; }
};
int main() {
    const Counter c; // 常量对象
    std::cout << "const 对象安全调用 get() = " << c.get() << "\n";
    return 0;
}`,
            output: `const 对象安全调用 get() = 10`
          },
          [
            ['特殊关键字', '`mutable` 突破 `const` 成员函数限制', '若某个辅助成员（如缓存计数或互斥锁）确实需要在 `const` 成员函数中修改，可用 `mutable` 修饰该成员。']
          ],
          [
            { q: '对于 `const MyClass obj;`，以下哪类成员函数可以被 `obj` 合法调用？', opts: ['任意非静态成员函数', '仅尾部带 `const` 修饰的常成员函数', '只能调用构造函数', '任何函数都不能调用'], ans: 1, exp: '为保护常量对象不被修改，编译器只允许它调用常成员函数。' },
            { q: '只负责读取而不修改成员状态的 `getX()` 函数，最佳声明习惯是？', opts: ['在尾部加上 `const`', '设为 `private`', '返回 `void`', '写成全局变量'], ans: 0, exp: '所有不改对象状态的成员函数都应加上尾部 `const` 以支持 `const T&` 传参调用。' }
          ]
        ),
        T('t10-1-5', '10.1.5', '对象的定义及存储空间',
          '每个对象在内存中只保存自己的非静态数据成员，所有对象共享代码段里的同一套成员函数！',
          [
            '==对象大小 `sizeof(obj)` 只计入非静态数据成员==（及对齐填充，若有虚函数再加 1 个 `vptr`），==成员函数和 `static` 成员不占对象内存==！',
            '==空类（无任何非静态成员）大小为 `1` 字节==，用于在内存中占位区分不同对象的地址。'
          ],
          {
            title: 'obj_size.cpp（验证成员函数不占对象空间与空类占 1B）',
            code: String.raw`#include <iostream>
class Empty {};
class Box {
    int a, b;
public:
    void f1() {}
    void f2() {}
};
int main() {
    std::cout << "sizeof(Empty)=" << sizeof(Empty)
              << ", sizeof(Box)=" << sizeof(Box) << " (仅两个 int=8B)\n";
    return 0;
}`,
            output: `sizeof(Empty)=1, sizeof(Box)=8 (仅两个 int=8B)`
          },
          [
            ['底层原理', '多个对象共享一份代码，如何区分谁的数据？', '编译器调用 `box1.f1()` 时会悄悄把 `&box1` 作为隐藏的 ==`this` 指针==传进 `f1`，从而精准读写对应对象的内存！']
          ],
          [
            { q: '类 `class Empty {};` 没有任何成员，`sizeof(Empty)` 的结果是？', opts: ['`0`', '`1`', '`4`', '`8`'], ans: 1, exp: 'C++ 为空类分配 1 字节占位，确保不同空类对象拥有不同的内存地址。' },
            { q: '给类增加 10 个普通非虚成员函数后，单个该类对象的 `sizeof` 会？', opts: ['增大 80 字节', '增大 40 字节', '完全不变', '变为 0'], ans: 2, exp: '成员函数存放在代码段为全类共享，不占用任何单个对象实例的内存。' }
          ]
        )
      ]),

      S('s10-2', '10.2', '初始化和撤销对象', [
        T('t10-2-1', '10.2.1', '构造函数',
          '创建对象时由编译器自动调用的特殊成员函数，专门负责初始化对象成员。',
          [
            '特征：==与类同名、无返回类型（连 `void` 都不能写）、支持重载==。',
            '推荐使用 ==成员初始化列表 `: a_(a), b_(b)`==（比函数体内赋值更高效，且 `const` 成员与引用成员 ==必须用初始化列表==！）。',
            '注意：==一旦手写了任意带参构造，编译器不再自动生成无参默认构造==（需手动补写或 `= default;`）。'
          ],
          {
            title: 'ctor.cpp（初始化列表与默认构造函数）',
            code: String.raw`#include <iostream>
class Point {
    const int id_;
    int x_, y_;
public:
    Point(int id, int x = 0, int y = 0) : id_(id), x_(x), y_(y) {}
    void show() const { std::cout << "#" << id_ << "(" << x_ << "," << y_ << ")\n"; }
};
int main() {
    Point p1(1), p2(2, 5, 6);
    p1.show(); p2.show();
    return 0;
}`,
            output: `#1(0,0)
#2(5,6)`
          },
          [
            ['必考大坑', '初始化列表的执行顺序', '成员初始化严格按照 ==类体中成员的声明顺序== 执行，==与初始化列表里写的先后顺序无关==！']
          ],
          [
            { q: '以下关于构造函数的说法，**错误**的是？', opts: ['构造函数名必须与类名完全相同', '构造函数可以有返回类型 `void`', '构造函数可以重载多个版本', '创建对象时自动调用'], ans: 1, exp: '构造函数绝对不能写任何返回类型，写 `void` 会直接编译报错。' },
            { q: '下列哪种成员**必须**在构造函数初始化列表中初始化？', opts: ['普通 `int` 成员', '`const` 数据成员与引用成员', '`static` 数据成员', '所有成员都必须'], ans: 1, exp: '`const` 和引用成员不能先默认构造再赋值，只能在初始化列表直接初始化。' }
          ]
        ),
        T('t10-2-2', '10.2.2', '拷贝构造函数',
          '用一个已存在的同类对象初始化一个全新对象时自动调用，含裸指针成员必须手写深拷贝！',
          [
            '标准签名：==`ClassName(const ClassName& other)`==（参数 ==必须是引用==，按值传参会无限递归调用自身直接报错！）。',
            '三大触发时机：① `A b = a;` 或 `A b(a);` 初始化新对象；② 按值向函数传对象；③ 函数按值返回局部对象（未被 RVO 优化时）。'
          ],
          {
            title: 'copy_ctor.cpp（手写深拷贝构造避免浅拷贝隐患）',
            code: String.raw`#include <iostream>
class IntBox {
    int* p_;
public:
    explicit IntBox(int v) : p_(new int(v)) {}
    IntBox(const IntBox& other) : p_(new int(*other.p_)) { // 深拷贝
        std::cout << "  [深拷贝构造触发]\n";
    }
    ~IntBox() { delete p_; }
    int val() const { return *p_; }
};
int main() {
    IntBox a(42);
    IntBox b = a; // 注意：这是初始化，调用拷贝构造函数，不是赋值运算符！
    std::cout << "a=" << a.val() << ", b=" << b.val() << "\n";
    return 0;
}`,
            output: `  [深拷贝构造触发]
a=42, b=42`
          },
          [
            ['极易混淆', '`A b = a;` vs `b = a;`', '==`A b = a;`== 在诞生新对象 `b`，调用的是==拷贝构造函数==；==`b = a;`== 两个对象早已存在，调用的是==拷贝赋值运算符 `operator=`==！']
          ],
          [
            { q: '拷贝构造函数的形参为什么**必须**是本类对象的引用 `const T&`？', opts: ['节省打字', '若按值传参 `T`，传实参时又会调用拷贝构造导致无限递归', '为了允许修改原对象', '标准随意规定'], ans: 1, exp: '按值传递本身就需要调用拷贝构造，逻辑上构成死循环，故语法硬性要求引用。' },
            { q: '已知 `A a; A b(a); A c = a; b = c;`，其中调用拷贝构造函数的次数是？', opts: ['1 次', '2 次', '3 次', '4 次'], ans: 1, exp: '`A b(a)` 和 `A c = a` 共 2 次拷贝构造；`b = c` 是赋值运算符调用。' }
          ],
          [
            {
              tag: '期末压轴范本',
              title: 'mystring_full.cpp（手写完整深拷贝 MyString 类：构造/拷贝/赋值/析构）',
              desc: '高校期末最高频大题：遵守三法则（构造 + 深拷贝构造 + 防自赋值深拷贝 `operator=` + 析构）。',
              code: String.raw`#include <cstring>
#include <iostream>
class MyString {
    char* data_;
public:
    MyString(const char* s = "") {
        data_ = new char[std::strlen(s) + 1];
        std::strcpy(data_, s);
    }
    MyString(const MyString& o) { // 深拷贝构造
        data_ = new char[std::strlen(o.data_) + 1];
        std::strcpy(data_, o.data_);
    }
    MyString& operator=(const MyString& o) { // 防自赋值 + 深拷贝赋值
        if (this == &o) return *this;
        delete[] data_;
        data_ = new char[std::strlen(o.data_) + 1];
        std::strcpy(data_, o.data_);
        return *this;
    }
    ~MyString() { delete[] data_; }
    const char* c_str() const { return data_; }
};
int main() {
    MyString a("Hello"), b = a, c;
    c = b; c = c; // 深拷贝与自赋值均完全安全！
    std::cout << a.c_str() << " | " << b.c_str() << " | " << c.c_str() << "\n";
    return 0;
}`,
              output: `Hello | Hello | Hello`
            }
          ]
        ),
        T('t10-2-3', '10.2.3', '析构函数',
          '对象生命周期结束被销毁前自动调用的清理函数，用于归还 `new` 内存、关闭文件等资源（RAII 核心）。',
          [
            '特征：名字为 ==`~类名()`==、==无返回类型、无任何参数、不能重载==（一个类只有一个析构函数）。',
            '同作用域内的多个局部对象，析构顺序与构造顺序 ==严格相反（先构造的后析构）==！'
          ],
          {
            title: 'dtor_order.cpp（验证局部对象先构造后析构 LIFO 顺序）',
            code: String.raw`#include <iostream>
struct Trace {
    int id;
    explicit Trace(int i) : id(i) { std::cout << "构造 " << id << "\n"; }
    ~Trace() { std::cout << "析构 " << id << "\n"; }
};
int main() {
    Trace t1(1), t2(2);
    return 0;
}`,
            output: `构造 1
构造 2
析构 2
析构 1`
          },
          [
            ['堆对象析构', '`new` 出的对象何时析构？', '栈对象离开 `{}` 自动析构；`new` 出的堆对象只有在显式执行 ==`delete p;`== 时才会调用析构函数（忘记 `delete` 既漏内存也不跑析构！）。']
          ],
          [
            { q: '关于析构函数，下列说法正确的是？', opts: ['一个类可以重载多个带参析构函数', '析构函数没有参数也没有返回值', '必须由程序员手动调用才会执行', '与构造顺序完全一致'], ans: 1, exp: '析构函数无参无返不可重载，对象销毁时自动调用且顺序与构造相反。' },
            { q: '按顺序创建栈对象 `A a, b, c;`，离开作用域时的析构顺序是？', opts: ['`a -> b -> c`', '`c -> b -> a`', '`b -> a -> c`', '随机'], ans: 1, exp: '栈区对象严格遵循后进先出（LIFO）逆序析构。' }
          ]
        ),
        T('t10-2-4', '10.2.4', '利用构造函数进行类型转换',
          '单参数构造函数默认充当“隐式转换构造函数”，加上 `explicit` 可防止意外隐式转换。',
          [
            '若类有单参构造 `Meter(double v)`，写 `Meter m = 5.0;` 或把 `5.0` 传给 `void f(Meter)` 时，编译器会自动隐式构造临时 `Meter(5.0)`。',
            '在单参构造函数前加 ==`explicit`== 关键字，可 ==禁止隐式自动转换==，强制要求显式写 `Meter(5.0)`，避免隐蔽 Bug！'
          ],
          {
            title: 'explicit_ctor.cpp（隐式转换构造与 explicit 拦截对比）',
            code: String.raw`#include <iostream>
struct Meter {
    double v;
    explicit Meter(double x) : v(x) {} // 加 explicit 防止意外把数字当 Meter
};
void printLen(Meter m) { std::cout << m.v << " m\n"; }

int main() {
    // printLen(3.5);        // 加了 explicit 后此处会编译报错拦截！
    printLen(Meter(3.5));    // 必须显式构造，意图清晰
    return 0;
}`,
            output: `3.5 m`
          },
          [
            ['反向转换', '转换函数 `operator double() const`', '单参构造负责“其他类型 → 本类”；若想让“本类 → `double`”，则定义类型转换成员函数 `explicit operator double() const { return v; }`。']
          ],
          [
            { q: '在单参数构造函数前加上 `explicit` 关键字的作用是？', opts: ['让函数变成内联函数', '禁止编译器利用该构造函数做隐式类型转换', '允许修改常量成员', '禁止创建对象'], ans: 1, exp: '`explicit` 要求必须显式构造对象，防止难以察觉的隐式类型转换。' },
            { q: '有 `class A { public: A(int x){} };`（无 `explicit`），则 `A obj = 10;` 会？', opts: ['编译报错', '合法，利用单参构造将 `10` 隐式转为 `A` 对象', '运行崩溃', '把 `10` 当地址'], ans: 1, exp: '未标 `explicit` 的单参构造函数允许拷贝初始化形式的隐式转换。' }
          ]
        ),
        T('t10-2-5', '10.2.5', '对象成员的构造和析构调用顺序',
          '当一个类（组合类）中包含其他类的对象作为成员变量时，先构造成员对象、再构造自己！',
          [
            '==构造铁律==：① 先按 ==类内声明顺序== 依次构造各个子对象成员 → ② 再执行外层类自己的构造函数体！',
            '==析构铁律==：严格完全逆序（先拆外层类自己，再按声明逆序拆各个子对象成员）。',
            '若成员对象没有无参默认构造函数，==必须在外层类的初始化列表中显式传参构造它==！'
          ],
          {
            title: 'member_order.cpp（验证组合类的成员与宿主构造/析构顺序）',
            code: String.raw`#include <iostream>
struct Engine {
    Engine()  { std::cout << "  [1] 构造 Engine\n"; }
    ~Engine() { std::cout << "  [~1] 析构 Engine\n"; }
};
struct Car {
    Engine eng; // 对象成员
    Car()  { std::cout << "  [2] 构造 Car\n"; }
    ~Car() { std::cout << "  [~2] 析构 Car\n"; }
};
int main() { Car c; return 0; }`,
            output: `  [1] 构造 Engine
  [2] 构造 Car
  [~2] 析构 Car
  [~1] 析构 Engine`
          },
          [
            ['口诀记忆', '建房子先造零件再装整机，拆房子先拆外壳再拆零件', '先成员对象 → 后外层宿主；析构时先外层宿主 → 后成员对象。']
          ],
          [
            { q: '类 `Car` 依次声明了成员对象 `Wheel w; Engine e;`，创建 `Car` 对象时构造顺序是？', opts: ['`Car -> Wheel -> Engine`', '`Wheel -> Engine -> Car`', '`Engine -> Wheel -> Car`', '`Car -> Engine -> Wheel`'], ans: 1, exp: '先按类内声明顺序构造 `w` 和 `e`，最后执行 `Car` 自己的构造函数。' },
            { q: '离开作用域销毁上述 `Car` 对象时，最先调用的析构函数是？', opts: ['`~Wheel()`', '`~Engine()`', '`~Car()`', '不确定'], ans: 2, exp: '析构与构造严格逆序，先执行 `~Car()`，再 `~Engine()`，最后 `~Wheel()`。' }
          ]
        )
      ]),

      S('s10-3', '10.3', '成员函数的其他情况', [
        T('t10-3-1', '10.3.1', '内联函数和外联函数',
          '写在类体内部直接实现的成员函数自动隐式成为内联函数；写在类外的默认是非内联外联函数。',
          [
            '==隐式内联==：函数体直接写在 `class { ... }` 里面的简短成员函数，自动具备 `inline` 属性。',
            '==显式内联==：类内只写声明、类外实现时在函数头加上 `inline` 关键字（一般仍写在头文件中）。'
          ],
          {
            title: 'inline_member.cpp（类内隐式内联 vs 类外实现）',
            code: String.raw`#include <iostream>
class Box {
    int v_ = 5;
public:
    int get() const { return v_; } // 类内定义：隐式内联
    void print() const;            // 类外定义：外联函数
};
void Box::print() const { std::cout << "Box=" << v_ << "\n"; }

int main() { Box b; b.print(); return 0; }`,
            output: `Box=5`
          },
          [
            ['工程分工', '何时放类内、何时放 `.cpp` 类外？', '1~3 行的简单 `getter/setter` 放类内清晰高效；复杂长函数放 `.cpp` 类外实现，减少头文件膨胀与编译时间。']
          ],
          [
            { q: '直接将成员函数的完整函数体写在 `class` 定义内部，该函数默认是？', opts: ['虚函数', '静态函数', '隐式内联函数', '友元函数'], ans: 2, exp: '类内直接定义的成员函数自动隐式视为 `inline` 函数。' },
            { q: '类外定义成员函数时想让它成为内联函数，应在何处加 `inline`？', opts: ['在类外定义头部加上 `inline`', '在 `main()` 调用处加', '在 `private:` 后加', '不能成为内联'], ans: 0, exp: '类外实现处加 `inline` 即可显式声明为内联成员函数。' }
          ]
        ),
        T('t10-3-2', '10.3.2', '成员函数重载',
          '同一个类内部允许存在多个同名成员函数（含构造函数），通过形参列表或尾部 `const` 区分。',
          [
            '与普通函数重载一样，可按 ==参数个数、参数类型、参数顺序== 重载。',
            '成员函数独有重载规则：==尾部是否带 `const` 可以构成重载==（非常量对象调非 `const` 版，常量对象调 `const` 版）！'
          ],
          {
            title: 'member_overload.cpp（含 const 与非 const 成员函数重载）',
            code: String.raw`#include <iostream>
class Bag {
    int x_ = 10;
public:
    int& at()       { std::cout << "[可写版] "; return x_; }
    int  at() const { std::cout << "[只读版] "; return x_; }
};
int main() {
    Bag b; const Bag cb;
    b.at() = 20;
    std::cout << b.at() << " | " << cb.at() << "\n";
    return 0;
}`,
            output: `[可写版] [可写版] 20 | [只读版] 10`
          },
          [
            ['实用技巧', '为什么容器 `operator[]` 总写一非 `const` 一 `const` 两个版本？', '让普通容器可以写 `v[0] = 5;` 修改元素，同时让 `const` 容器也能正常只读 `int x = cv[0];`！']
          ],
          [
            { q: '同一个类中同时定义 `int get();` 和 `int get() const;` 合法吗？', opts: ['合法，尾部 `const` 修饰隐式 `this` 指针，构成合法重载', '非法，仅 `const` 不同不能重载', '仅构造函数可以', '运行时会报错'], ans: 0, exp: '两者隐式 `this` 类型分别是 `T* const` 与 `const T* const`，底层 `const` 不同，构成合法重载。' },
            { q: '同类中 `void f(int);` 和 `int f(int);` 能否重载？', opts: ['可以', '不可以（仅返回值类型不同不能重载）', '加 `inline` 就可以', '设为 `private` 就可以'], ans: 1, exp: '无论普通函数还是成员函数，仅返回值不同均不可构成重载。' }
          ]
        ),
        T('t10-3-3', '10.3.3', 'this 指针',
          '每个非静态成员函数隐藏的第一个参数，恒指向正在调用该函数的当前对象地址！',
          [
            '类型：在普通成员函数中为 ==`类名* const this`==；在 `const` 成员函数中为 ==`const 类名* const this`==。',
            '两大典型用途：① 区分同名形参与成员变量（`this->x = x;`）；② ==返回 `*this` 引用实现链式调用==（如 `obj.add(1).add(2)`）。',
            '注意：==`static` 静态成员函数和友元函数没有 `this` 指针==！'
          ],
          {
            title: 'this_ptr.cpp（用 return *this 实现流畅链式调用）',
            code: String.raw`#include <iostream>
class Calc {
    int val_;
public:
    explicit Calc(int val = 0) : val_(val) {}
    Calc& add(int x) { this->val_ += x; return *this; }
    int value() const { return val_; }
};
int main() {
    Calc c(10);
    c.add(5).add(3).add(2); // 每次返回 *this 引用，支持连续点调用
    std::cout << "结果 = " << c.value() << "\n";
    return 0;
}`,
            output: `结果 = 20`
          },
          [
            ['特殊语句', '`return *this;` 返回引用 vs 返回值', '返回 ==`Calc&`（引用）== 时连续 `add(5).add(3)` 全改的是同一个对象 `c`；如果忘了写 `&` 返回值拷贝，后面 `.add(3)` 改的是临时副本，原对象不受影响！']
          ],
          [
            { q: '下列哪类函数中**不存在**隐藏的 `this` 指针？', opts: ['构造函数', '析构函数', '`static` 静态成员函数', '常成员函数'], ans: 2, exp: '静态成员函数属于整个类而非某个特定对象，因此没有 `this` 指针。' },
            { q: '在成员函数中写 `return *this;`（返回类型 `T&`）返回的是？', opts: ['当前对象的地址', '当前对象本身的引用', '空指针', '类名的字符串'], ans: 1, exp: '`this` 是指向当前对象的指针，解引用 `*this` 即当前对象本身。' }
          ]
        )
      ]),

      S('s10-4', '10.4', '静态成员', [
        T('t10-4-1', '10.4.1', '静态数据成员',
          '用 `static` 修饰的数据成员属于整个类而非单个对象，全类所有实例共享唯一一份静态存储！',
          [
            '存储在全局静态区，==不计入 `sizeof(对象)`==；即使还没创建任何对象，静态成员也已存在。',
            '初始化铁律：传统普通静态成员 ==必须在类外单独定义并初始化==（`int Student::count = 0;`，类外不再写 `static`！）；C++17 起可在类内直接写 `inline static int count = 0;`。'
          ],
          {
            title: 'static_data.cpp（统计当前存活对象总数）',
            code: String.raw`#include <iostream>
class Student {
public:
    static int count; // 类内声明
    Student()  { ++count; }
    ~Student() { --count; }
};
int Student::count = 0; // 类外定义并初始化（不写 static）

int main() {
    Student s1, s2;
    std::cout << "当前学生数 = " << Student::count << "\n";
    return 0;
}`,
            output: `当前学生数 = 2`
          },
          [
            ['访问方式', '推荐 `类名::静态成员` 访问', '虽然也能通过对象 `s1.count` 访问，但写 ==`Student::count`== 一眼就能看出它是全类共享的静态成员！']
          ],
          [
            { q: '静态数据成员（非 `inline` / `constexpr`）的正确初始化位置是？', opts: ['构造函数初始化列表中', '在类外部用 `类型 类名::成员名 = 初值;` 初始化', '在析构函数中', '无需定义'], ans: 1, exp: '静态成员不属于单个对象，不能在构造函数初始化列表初始化，须在类外分配空间。' },
            { q: '类 `A` 有 1 个 `int` 和 1 个 `static int`，`sizeof(A)` 等于？', opts: ['`8`', '`4`', '`0`', '`1`'], ans: 1, exp: '静态成员存在全局区，不占用单个对象实例空间。' }
          ]
        ),
        T('t10-4-2', '10.4.2', '静态成员函数',
          '用 `static` 修饰的成员函数，可通过 `类名::函数()` 直接调用，无需先创建对象。',
          [
            '核心限制：静态成员函数 ==没有 `this` 指针==，因此 ==只能直接访问静态数据成员和静态成员函数==，不能直接访问普通非静态成员！',
            '普通非静态成员函数则 ==可以自由访问== 静态成员和非静态成员。'
          ],
          {
            title: 'static_func.cpp（无需创建对象直接用类名调用）',
            code: String.raw`#include <iostream>
class MathUtil {
    inline static int calls_ = 0; // C++17 类内初始化
public:
    static int cube(int x) { ++calls_; return x * x * x; }
    static int callCount() { return calls_; }
};
int main() {
    std::cout << "3³=" << MathUtil::cube(3)
              << ", 调用次数=" << MathUtil::callCount() << "\n";
    return 0;
}`,
            output: `3³=27, 调用次数=1`
          },
          [
            ['不能同时修饰', '`static` 成员函数不能加尾部 `const` 也不能是 `virtual`', '因为尾部 `const` 和 `virtual` 都依赖 `this` 指针，而静态成员函数根本没有 `this`！']
          ],
          [
            { q: '在类的静态成员函数内部，**不能**直接访问的是？', opts: ['本类静态数据成员', '本类其他静态成员函数', '本类普通非静态数据成员', '全局变量'], ans: 2, exp: '静态成员函数无 `this` 指针，不知道去访问哪个具体对象的非静态成员。' },
            { q: '调用公有静态成员函数 `A::show()` 之前，是否必须先创建类 `A` 的对象？', opts: ['必须创建', '不需要，可直接通过 `类名::函数名()` 调用', '至少创建两个', '看操作系统'], ans: 1, exp: '静态成员属于类本身，不依赖任何对象实例即可调用。' }
          ]
        ),
        T('t10-4-3', '10.4.3', '类自身类型的静态成员变量',
          '类内不能定义自身类型的普通成员变量（无限递归），但可以定义自身类型的 `static` 成员或指针！',
          [
            '原理：普通成员 `class A { A self; };` 会导致 `sizeof(A)` 无穷大编译报错；而 ==`static A instance;`== 存在类外静态区、不计入 `sizeof(A)`，完全合法！',
            '经典工程应用：==单例模式（Singleton）== 或预定义默认常量对象（如 `Color::BLACK`、`Point::ORIGIN`）。'
          ],
          {
            title: 'static_self.cpp（类内定义自身类型的静态常量对象）',
            code: String.raw`#include <iostream>
class Point {
public:
    int x, y;
    static const Point ORIGIN; // 合法！不占普通对象内存
    Point(int a, int b) : x(a), y(b) {}
};
const Point Point::ORIGIN(0, 0);

int main() {
    std::cout << "原点=(" << Point::ORIGIN.x << "," << Point::ORIGIN.y << ")\n";
    return 0;
}`,
            output: `原点=(0,0)`
          },
          [
            ['合法性对比', '类内可以写哪些含本类名 `A` 的成员？', '==`A* ptr;`（指针）、`A& ref;`（引用）、`static A obj;`（静态对象）== 这三种都合法；唯独普通成员 `A obj;` 非法！']
          ],
          [
            { q: '在类 `class Node { ... };` 定义内部，以下哪条成员声明会直接编译报错？', opts: ['`Node* next;`', '`static Node head;`', '`Node child;`', '`static Node* tail;`'], ans: 2, exp: '非静态自身类型成员 `Node child;` 会导致对象大小无限递归，编译失败。' },
            { q: '静态成员 `static Point ORIGIN;` 为何能写在 `Point` 类定义里？', opts: ['因为编译器删掉了它', '因为静态成员不存放在对象实例内部，不影响 `sizeof(Point)`', '因为它是 `private`', '因为 `Point` 很小'], ans: 1, exp: '静态成员在类外静态区独立分配，不会引发对象尺寸递归。' }
          ]
        )
      ]),

      S('s10-5', '10.5', '友元', [
        T('t10-5-1', '10.5.1', '友元函数',
          '在类内用 `friend` 声明外部普通函数，授权它直接访问本类的 `private` / `protected` 成员。',
          [
            '友元函数 ==不是类的成员函数==，因此 ==没有 `this` 指针==，访问对象私有成员必须通过形参传入对象（如 `const Point& p`）。',
            '友元声明写在类的 `public` 或 `private` 区 ==效果完全相同==；最常见用途是重载 `<<` 输出运算符和计算两点距离。'
          ],
          {
            title: 'friend_func.cpp（友元函数直接读取私有坐标算距离）',
            code: String.raw`#include <cmath>
#include <iostream>
class Point {
    double x_, y_;
    friend double dist(const Point& a, const Point& b); // 授权友元
public:
    Point(double x, double y) : x_(x), y_(y) {}
};
double dist(const Point& a, const Point& b) {
    return std::hypot(a.x_ - b.x_, a.y_ - b.y_); // 直接读 private！
}
int main() {
    std::cout << "距离 = " << dist(Point(0, 0), Point(3, 4)) << "\n";
    return 0;
}`,
            output: `距离 = 5`
          },
          [
            ['三大铁律', '友元关系的三个“不”', '① ==单向不对称==（A 是 B 的友元 ≠ B 是 A 的友元）；② ==不能传递==（朋友的朋友不是朋友）；③ ==不能被继承==（父类的友元不是子类的友元）！']
          ],
          [
            { q: '关于友元函数的说法，正确的是？', opts: ['友元函数属于该类的成员函数', '友元函数内部拥有 `this` 指针', '友元函数不是成员函数，但可直接访问该类私有成员', '友元关系可以自动继承给派生类'], ans: 2, exp: '友元函数本质仍是外部函数，没有 `this` 指针，但获得了访问私有成员的特权。' },
            { q: '友元函数声明放在 `private:` 下面，类外还能调用该友元函数吗？', opts: ['不能调用', '可以调用，友元声明不受 `public/private` 访问区限制', '只能在构造函数里调用', '编译报错'], ans: 1, exp: '友元声明只是授予权限，放在类中任意区效果一致。' }
          ]
        ),
        T('t10-5-2', '10.5.2', '友元成员函数',
          '精准授权“另一个类中的某一个成员函数”访问本类私有成员，比开放整个友元类更克制安全。',
          [
            '声明格式：`friend 返回类型 另一类名::成员函数名(形参);`。',
            '编写顺序注意：需先 ==前向声明== 目标类，再定义持有该成员函数的类声明，最后在目标类中写 `friend` 声明并实现该成员函数。'
          ],
          {
            title: 'friend_member.cpp（精准授权 B::inspect 访问 A 的私有成员）',
            code: String.raw`#include <iostream>
class Secret; // 1. 前向声明
class Auditor {
public:
    void inspect(const Secret& s); // 2. 先声明，等 Secret 完整后再实现
};
class Secret {
    int code_ = 777;
    friend void Auditor::inspect(const Secret& s); // 3. 精准授权单个成员函数
};
void Auditor::inspect(const Secret& s) {
    std::cout << "审计员读取机密码 = " << s.code_ << "\n";
}
int main() {
    Secret sec; Auditor aud; aud.inspect(sec);
    return 0;
}`,
            output: `审计员读取机密码 = 777`
          },
          [
            ['最小权限', '友元成员函数 vs 友元类', '只需开放 1 个函数权限时优先用==友元成员函数==，尽量不把整个类设为友元，减少破坏封装的面积。']
          ],
          [
            { q: '把类 `B` 的成员函数 `void B::show(A&)` 声明为类 `A` 的友元，正确写法是？', opts: ['`friend void show(A&);`', '`friend void B::show(A&);`', '`friend class B;`', '`static void B::show(A&);`'], ans: 1, exp: '必须带上所属类作用域 `B::` 精确指明哪一个成员函数。' },
            { q: '类 `B` 的 `show()` 是类 `A` 的友元成员函数，则类 `B` 的另一个成员函数 `edit()` 能访问 `A` 的私有成员吗？', opts: ['可以', '不可以，友元权限仅限被声明的那一个成员函数', '继承后可以', '编译警告但可用'], ans: 1, exp: '友元成员函数只对那一个函数开放访问权，其余成员函数无权访问。' }
          ]
        ),
        T('t10-5-3', '10.5.3', '友元类',
          '声明 `friend class B;` 后，类 `B` 的所有成员函数都自动拥有访问当前类私有成员的权限。',
          [
            '典型场景：容器类与它的迭代器类、链表类 `LinkedList` 与节点类 `Node` 之间紧密协作。',
            '牢记：在类 `A` 中声明 `friend class B;` 后，==`B` 能看 `A` 的私有成员，但 `A` 不能看 `B` 的私有成员==（单向授权！）。'
          ],
          {
            title: 'friend_class.cpp（节点类授权链表类作为友元类）',
            code: String.raw`#include <iostream>
class Node {
    int data_;
    friend class List; // List 的全部成员函数均可直接读 data_
public:
    explicit Node(int d) : data_(d) {}
};
class List {
public:
    void printNode(const Node& n) const { std::cout << "节点值=" << n.data_ << "\n"; }
};
int main() {
    Node n(55); List lst; lst.printNode(n);
    return 0;
}`,
            output: `节点值=55`
          },
          [
            ['封装提醒', '友元是否违背封装？', '适当使用友元能在不把私有字段做成 `public` 的前提下提升紧密协作类之间的效率；但切忌滥用，以免退化成全透明结构体。']
          ],
          [
            { q: '若类 `A` 声明 `friend class B;`，类 `B` 声明 `friend class C;`，则类 `C` 能否直接访问类 `A` 的私有成员？', opts: ['能（友元可传递）', '不能（友元不具传递性）', '如果 `C` 继承 `B` 就能', '仅能访问静态成员'], ans: 1, exp: '友元关系既不对称、不传递，也不可继承。' },
            { q: '类 `A` 声明 `friend class B;` 后，意味着？', opts: ['`A` 的成员函数可访问 `B` 的私有成员', '`B` 的所有成员函数都可访问 `A` 的私有成员', '`B` 自动继承了 `A`', '`A` 和 `B` 互相能访问私有成员'], ans: 1, exp: '在 `A` 里认 `B` 当友元，是单向向 `B` 敞开 `A` 的私有权限。' }
          ]
        )
      ])
    ]
  });
})();
