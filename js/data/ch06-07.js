// 第6章 指针 / 第7章 函数
(function () {
  const { registerChapter, S, L, T } = window.CPP_BOOK;

  // ==================== 第6章 指针 ====================
  registerChapter({
    id: 'ch6',
    title: '第6章 指针',
    desc: '指针运算、指针处理数组与字符串、动态内存 new/delete、深浅拷贝及特殊指针。',
    sections: [
      L('t6-1', '6.1', '指针与指针变量',
        '内存单元的地址称为指针；专门用来存放另一个变量地址的变量称为指针变量。',
        [
          '定义格式：==`目标类型* 指针名;`==，其中目标类型决定了每次解引用读几个字节以及步长大小。',
          '同一系统下 ==所有类型的指针变量自身大小相同==（64 位系统恒占 ==8 字节==，32 位占 4 字节）。',
          '指针未指向有效对象时必须初始化为 ==`nullptr`==（C++11 空指针），严禁留成野指针！'
        ],
        {
          title: 'ptr_basic.cpp（观察指针变量值与自身字节数）',
          code: String.raw`#include <iostream>
int main() {
    int a = 42;
    int* p = &a; // p 存的是变量 a 的内存地址
    std::cout << "a 的地址 = " << p << ", 通过 *p 读值 = " << *p << "\n";
    std::cout << "sizeof(int*)=" << sizeof(int*) << ", sizeof(char*)=" << sizeof(char*) << "\n";
    return 0;
}`,
          output: `a 的地址 = 0x7ffc10a0401c, 通过 *p 读值 = 42
sizeof(int*)=8, sizeof(char*)=8`
        },
        [
          ['定义陷阱', '一行定义多个指针时的 `*` 归属', '`int* p1, p2;` 中 ==只有 `p1` 是指针，`p2` 是普通 `int`==！因为 `*` 只修饰紧跟它的变量名，多变量应写 `int *p1, *p2;` 或分两行写。']
        ],
        [
          { q: '在 64 位系统中，`sizeof(double*)` 与 `sizeof(char*)` 的关系是？', opts: ['前者是后者的 8 倍', '两者相等，均为 8 字节', '前者 8 字节，后者 1 字节', '取决于所指变量的值'], ans: 1, exp: '指针变量本身只存内存地址，64 位系统所有类型指针一律占 8 字节。' },
          { q: '语句 `int* p, q;` 定义了？', opts: ['两个 `int*` 指针', '一个 `int*` 指针 `p` 和一个普通 `int` 变量 `q`', '两个普通 `int`', '语法错误'], ans: 1, exp: '`*` 仅绑定紧邻的 `p`，`q` 是普通整型。' }
        ]
      ),

      S('s6-2', '6.2', '指针的运算', [
        T('t6-2-1', '6.2.1', '& 和 * 运算符',
          '取地址运算符 `&` 与间接访问（解引用）运算符 `*` 互为逆运算。',
          [
            '==`&x`==：取出变量 `x` 的内存首地址。',
            '==`*p`==：顺着指针 `p` 中存的地址找到目标内存单元，可直接读或改写原变量！',
            '牢记：定义里的 `int* p` 中的 `*` 是==类型声明符==，而表达式里的 `*p` 才是==解引用运算符==。'
          ],
          {
            title: 'addr_deref.cpp（通过 *p 间接修改原变量）',
            code: String.raw`#include <iostream>
int main() {
    int x = 10;
    int* p = &x;
    *p = 99; // 间接修改 x 的内存内容
    std::cout << "x = " << x << ", *(&x) = " << *(&x) << "\n";
    return 0;
}`,
            output: `x = 99, *(&x) = 99`
          },
          [
            ['符号多重含义', '`&` 与 `*` 在不同位置的含义', '定义语句中 `int& r = a;` 是==引用声明==，`int* p;` 是==指针声明==；执行语句中 `&a` 是==取地址==，`*p` 是==解引用==，`a * b` 是乘法。']
          ],
          [
            { q: '已知 `int a = 5, *p = &a;`，与 `a` 完全等价的表达式是？', opts: ['`&p`', '`*p`', '`p`', '`*&p`'], ans: 1, exp: '`p` 存着 `a` 的地址，对 `p` 解引用 `*p` 即等价于变量 `a` 本身。' },
            { q: '对空指针 `int* p = nullptr;` 执行 `*p = 1;` 会导致？', opts: ['安全赋值为 1', '忽略不执行', '运行时段错误崩溃（未定义行为）', '自动分配内存'], ans: 2, exp: '绝不可解引用空指针或未初始化野指针。' }
          ]
        ),
        T('t6-2-2', '6.2.2', '指针的赋值',
          '指针变量只能接收同类型对象的地址、同类型指针的值或空指针 `nullptr`。',
          [
            '指针赋值 `p2 = p1;` 让 ==两个指针指向同一块内存==（不复制数据本身），改 `*p2` 同时也会改 `*p1`。',
            '不同类型指针（如 `int*` 与 `double*`）==不能直接互相赋值==（`void*` 除外）。'
          ],
          {
            title: 'ptr_assign.cpp（多指针共享同一目标内存）',
            code: String.raw`#include <iostream>
int main() {
    int a = 10, b = 20;
    int* p1 = &a;
    int* p2 = p1; // p2 与 p1 同指 a
    *p2 = 55;
    p2 = &b;      // p2 改指 b，不影响 p1
    std::cout << "a=" << a << ", *p1=" << *p1 << ", *p2=" << *p2 << "\n";
    return 0;
}`,
            output: `a=55, *p1=55, *p2=20`
          },
          [
            ['易混辨析', '`p2 = p1` vs `*p2 = *p1`', '==`p2 = p1` 改变指针指向==（让 `p2` 指向 `p1` 所指地址）；==`*p2 = *p1` 不改指向==，只是把 `p1` 指向的数值拷贝进 `p2` 指向的内存！']
          ],
          [
            { q: '已知 `int a = 1, b = 2, *p = &a, *q = &b;`，执行 `*p = *q;` 后？', opts: ['`p` 和 `q` 都指向 `b`', '`a` 变为 `2`，`p` 仍指向 `a`', '`b` 变为 `1`', '编译报错'], ans: 1, exp: '`*p = *q` 等价于 `a = b`，只拷贝数据不改变指针指向。' },
            { q: '现代 C++ 中给指针赋空值最推荐的写法是？', opts: ['`p = "";`', '`p = nullptr;`', '`*p = 0;`', '`p = false;`'], ans: 1, exp: 'C++11 的 `nullptr` 是类型安全的空指针字面量，优于传统宏 `NULL`。' }
          ]
        ),
        T('t6-2-3', '6.2.3', '指针用法初探',
          '利用指针在外部间接访问和交换变量数据，是后续函数传址与动态结构的基础。',
          [
            '通过指针可以在不直接出现原变量名的位置读写该内存（例如传入函数实现 `swap`）。',
            '操作来源不明的指针前，养成 ==先判空 `if (p != nullptr)` 再解引用== 的安全习惯。'
          ],
          {
            title: 'ptr_swap_intro.cpp（通过指针交换两个整数）',
            code: String.raw`#include <iostream>
int main() {
    int x = 10, y = 20;
    int *px = &x, *py = &y;
    int tmp = *px; *px = *py; *py = tmp;
    std::cout << "交换后: x=" << x << ", y=" << y << "\n";
    return 0;
}`,
            output: `交换后: x=20, y=10`
          },
          [
            ['交换陷阱', '交换指针本身 vs 交换所指内容', '若写 `int* t = px; px = py; py = t;` 只是互换了 `px`/`py` 的指向，==原变量 `x` 和 `y` 的值并没有交换==！']
          ],
          [
            { q: '设 `int a=3, b=5, *p=&a, *q=&b;`，仅交换 `p` 和 `q` 两个指针变量的值后，`a` 和 `b` 分别是？', opts: ['`5` 和 `3`', '`3` 和 `5`（原变量不变）', '`3` 和 `3`', '`5` 和 `5`'], ans: 1, exp: '仅修改指针指向不会改动原变量 `a`、`b` 内存中的值。' },
            { q: '使用指针前防止程序崩溃最重要的好习惯是？', opts: ['不初始化', '解引用前确认非 `nullptr` 且目标对象仍存活', '强转成 `int`', '全用 `void*`'], ans: 1, exp: '确保指针有效且非空即可杜绝绝大多数指针崩溃。' }
          ]
        ),
        T('t6-2-4', '6.2.4', '指针的加减运算和关系运算',
          '指针加减整数按所指类型字节数 `sizeof(T)` 为步长移动，同数组指针相减得元素个数差。',
          [
            '==`p + n` 的实际地址偏移 = `n * sizeof(T)`==（例如 `int* p` 执行 `p + 1` 地址增加 4 字节，`double*` 增加 8 字节）。',
            '指向同一数组的两指针相减 ==`p2 - p1` 结果是相隔的元素个数==（注意：==两个指针不能相加 `p1 + p2`==！）。',
            '关系比较 `<`/`>`/`==` 仅在指向 ==同一数组（或末尾后一格）== 时有意义。'
          ],
          {
            title: 'ptr_arith.cpp（步长跳跃与 *p++ 优先级实战）',
            code: String.raw`#include <iostream>
int main() {
    int a[4] = {10, 20, 30, 40};
    int* p = a;
    int v1 = *p++;   // 等价于 *(p++)：先取 10，再让 p 移向 a[1]
    int v2 = (*p)++; // 把 a[1] 从 20 改成 21，v2 得旧值 20
    std::cout << "v1=" << v1 << ", v2=" << v2 << ", a[1]=" << a[1]
              << ", 距离尾元素=" << (&a[3] - p) << "\n";
    return 0;
}`,
            output: `v1=10, v2=20, a[1]=21, 距离尾元素=2`
          },
          [
            ['期末必考', '`*p++` vs `(*p)++` vs `*++p`', '后缀 `++` 优先级高于 `*`：==`*p++` 移动指针（先取值后后移）==；==`(*p)++` 让所指元素值加 1（指针不动）==；==`*++p` 指针先移向下一格再取值==。']
          ],
          [
            { q: '已知 `int a[5]={1,2,3,4,5}, *p=a;`，执行 `int x = *++p;` 后 `x` 为？', opts: ['`1`', '`2`', '`3`', '`0`'], ans: 1, exp: '前缀 `++` 与 `*` 同级右结合，先 `++p` 指向 `a[1]`，再解引用得 `2`。' },
            { q: '指向同一 `int` 数组的两个指针 `p1, p2`，以下哪种运算是**非法**的？', opts: ['`p2 - p1`', '`p1 + 2`', '`p1 + p2`', '`p1 < p2`'], ans: 2, exp: '两内存地址相加毫无物理意义，C++ 禁止指针与指针相加。' }
          ]
        )
      ]),

      S('s6-3', '6.3', '用指针处理一维数组', [
        T('t6-3-1', '6.3.1', '用指针处理数值型数组',
          '数组名在表达式中自动退化为首元素指针 `&a[0]`，下标访问本质就是指针偏移。',
          [
            '恒等变换公式：==`a[i] == *(a + i) == *(p + i) == p[i]`==（其中 `p = a`）。',
            '区别：==数组名 `a` 是地址常量，不能执行 `a++`==；而指针变量 `p` 是变量，可以自由 `p++` 步进遍历！'
          ],
          {
            title: 'ptr_array.cpp（指针步进遍历数值数组求和）',
            code: String.raw`#include <iostream>
int main() {
    int a[4] = {10, 20, 30, 40};
    int sum = 0;
    for (int* p = a; p < a + 4; ++p) {
        sum += *p;
    }
    std::cout << "指针遍历求和 = " << sum << "\n";
    return 0;
}`,
            output: `指针遍历求和 = 100`
          },
          [
            ['重要区别', '`a` 与 `p` 虽都能下标访问，但 `a` 不是指针变量！', '① `sizeof(a)` 是整个数组字节数，`sizeof(p)` 永远是 8；② `p++` 合法，==`a++` 直接编译报错==！']
          ],
          [
            { q: '设 `int a[5] = {2,4,6,8,10}, *p = a + 1;`，则 `p[2]` 的值是？', opts: ['`4`', '`6`', '`8`', '`10`'], ans: 2, exp: '`p` 指向 `a[1]`，`p[2]` 即 `*(p + 2) = a[3] = 8`。' },
            { q: '若 `int a[5];`，以下语句中会编译报错的是？', opts: ['`int* p = a;`', '`*(a + 2) = 10;`', '`a++;`', '`int* q = &a[4];`'], ans: 2, exp: '数组名 `a` 是不可修改的常量地址，不能自增。' }
          ],
          [
            {
              tag: '指针逆置',
              title: 'ptr_reverse.cpp（首尾双指针原地逆置一维数组）',
              desc: '用 `int* l = a` 和 `int* r = a + n - 1` 代替下标移动，直观体会指针比较与步进。',
              code: String.raw`#include <iostream>
#include <utility>
int main() {
    int a[] = {1, 2, 3, 4, 5};
    for (int *l = a, *r = a + 4; l < r; ++l, --r) {
        std::swap(*l, *r);
    }
    for (int* p = a; p < a + 5; ++p) std::cout << *p << " ";
    std::cout << "\n";
    return 0;
}`,
              output: `5 4 3 2 1 `
            },
            {
              tag: '指针冒泡',
              title: 'ptr_bubble_sort.cpp（纯指针偏移写法实现冒泡排序）',
              desc: '使用 `*(p + j)` 与 `*(p + j + 1)` 完成冒泡排序，加深对 `a[i] == *(a + i)` 的理解。',
              code: String.raw`#include <iostream>
#include <utility>
void bubbleSortPtr(int* p, int n) {
    for (int i = 0; i < n - 1; ++i)
        for (int j = 0; j < n - 1 - i; ++j)
            if (*(p + j) > *(p + j + 1)) std::swap(*(p + j), *(p + j + 1));
}
int main() {
    int a[] = {8, 3, 6, 2, 9};
    bubbleSortPtr(a, 5);
    for (int x : a) std::cout << x << " ";
    std::cout << "\n";
    return 0;
}`,
              output: `2 3 6 8 9 `
            }
          ]
        ),
        T('t6-3-2', '6.3.2', '用指针处理字符数组和字符串',
          '字符指针可直接指向只读字符串字面量，或像游标一样逐字符扫描字符数组直到 `\'\\0\'`。',
          [
            '指向字符串字面量必须加 `const`：==`const char* p = "Hello";`==（字面量住在只读区，绝不可通过 `*p = \'X\'` 修改！）。',
            '`cout << p` 对 `char*` 有特殊重载：==从 `p` 开始一路打印字符直到遇见 `\'\\0\'`==（而不是像 `int*` 那样打印地址！）。'
          ],
          {
            title: 'ptr_cstr.cpp（用字符指针手写 strlen 遍历）',
            code: String.raw`#include <iostream>
int main() {
    const char* s = "C++Pointer";
    const char* p = s;
    while (*p != '\0') ++p; // 一直走到结束符 '\0'
    std::cout << s << " 的长度 = " << (p - s) << "\n";
    return 0;
}`,
            output: `C++Pointer 的长度 = 10`
          },
          [
            ['极易混淆', '`cout << p` 打印字符指针 vs 打印整型指针', '传入 `int*` 会打印十六进制内存地址；传入 `char*` 会被当作==C 字符串打印文本内容==！想打印 `char*` 的真实地址需强转为 `static_cast<const void*>(p)`。']
          ],
          [
            { q: '执行 `const char* p = "ABCDE"; cout << (p + 2);` 输出结果是？', opts: ['`C`', '`CDE`', '内存地址', '`ABC`'], ans: 1, exp: '`p + 2` 指向 `\'C\'`，`cout` 从此处一直打印到结尾 `\'\\0\'`，输出 `CDE`。' },
            { q: '语句 `const char* p = "hi";` 中，指针 `p` 本身可以执行 `p = "bye";` 吗？', opts: ['可以，`const` 修饰的是指向的字符，不是 `p` 本身', '不可以，`p` 不能改指向', '会修改原字符串内容', '编译报错'], ans: 0, exp: '`const` 在 `*` 左侧仅禁止通过 `*p` 改字面量，允许 `p` 改指另一串字面量。' }
          ]
        )
      ]),

      S('s6-4', '6.4', '动态内存分配', [
        T('t6-4-1', '6.4.1', '简单变量空间的申请和释放',
          '在程序运行期间按需向堆区（Heap）申请单个对象内存，用完必须手动归还。',
          [
            '申请：==`T* p = new T(初值);`==；释放：==`delete p; p = nullptr;`==。',
            '忘记 `delete` 会造成 ==内存泄漏==；`delete` 后不置空继续访问会成为 ==悬空指针（野指针）==；重复 `delete` 非空地址会引发崩溃！'
          ],
          {
            title: 'new_single.cpp（堆区单对象申请、使用与安全释放）',
            code: String.raw`#include <iostream>
int main() {
    int* p = new int(2026); // 堆上申请并初始化为 2026
    std::cout << "*p = " << *p << "\n";
    delete p;
    p = nullptr; // 养成置空习惯，再次 delete nullptr 也安全无害
    return 0;
}`,
            output: `*p = 2026`
          },
          [
            ['用法对比', '`new / delete` vs C 语言 `malloc / free`', '`new` 是 C++ 运算符，==自动计算字节、返回强类型指针、自动调用类构造函数==；`malloc` 只是库函数，返回 `void*` 且==不调用构造和析构==。']
          ],
          [
            { q: '执行 `delete p;` 之后，为了防止形成悬空指针，紧接着应写？', opts: ['`delete p;`', '`p = nullptr;`', '`*p = 0;`', '`new p;`'], ans: 1, exp: '`delete p` 归还堆内存但不会清空 `p` 中存的旧地址，须立刻置 `nullptr`。' },
            { q: '对一个值为 `nullptr` 的指针执行 `delete p;` 会发生什么？', opts: ['立刻段错误崩溃', '什么也不做，完全安全', '编译报错', '内存泄漏'], ans: 1, exp: 'C++ 标准保证 `delete nullptr` 是安全的空操作。' }
          ]
        ),
        T('t6-4-2', '6.4.2', '动态数组空间的申请和释放',
          '解决原生静态数组长度必须在编译期写死的局限，允许运行期按输入的 `n` 申请数组。',
          [
            '申请：==`T* arr = new T[n]{};`==（末尾加 `{}` 可直接全清零）；释放：==必须配对使用 `delete[] arr;`==！',
            '严格配对原则：`new` ↔ `delete`，==`new[]` ↔ `delete[]`==，切忌漏掉方括号 `[]`！'
          ],
          {
            title: 'new_array.cpp（运行期决定长度的动态数组）',
            code: String.raw`#include <iostream>
int main() {
    int n = 4; // 可以来自 cin 运行期输入
    int* arr = new int[n]{10, 20, 30, 40};
    for (int i = 0; i < n; ++i) std::cout << arr[i] << " ";
    std::cout << "\n";
    delete[] arr; // 必须带 [] 释放！
    arr = nullptr;
    return 0;
}`,
            output: `10 20 30 40 `
          },
          [
            ['特殊提醒', '为什么 `new[]` 绝不能用普通 `delete` 释放？', '对对象数组，`new[]` 会在开头藏入数组长度信息；缺少 `[]` 会漏调其余对象的析构函数甚至直接破坏堆结构引发崩溃！']
          ],
          [
            { q: '使用 `int* p = new int[10];` 申请的内存，正确的释放语句是？', opts: ['`delete p;`', '`delete[] p;`', '`free(p);`', '`delete p[10];`'], ans: 1, exp: '`new[]` 申请的动态数组必须配对使用 `delete[]` 释放。' },
            { q: '动态数组相比普通局部数组 `int a[100]` 的主要优点是？', opts: ['不需要手动释放', '长度可在运行期动态确定且位于大容量堆区', '下标从 1 开始', '自带越界检查'], ans: 1, exp: '动态数组长度可由运行期变量指定，且存放在远大于栈空间的堆区。' }
          ],
          [
            {
              tag: '动态二维数组',
              title: 'dynamic_2d.cpp（用 int** 动态申请并严格逆序释放二维矩阵）',
              desc: '先申请行指针数组 `new int*[rows]`，再逐行申请列空间；释放时必须先逐行 `delete[] mat[i]`，最后 `delete[] mat`！',
              code: String.raw`#include <iostream>
int main() {
    int rows = 2, cols = 3;
    int** mat = new int*[rows];
    for (int i = 0; i < rows; ++i) {
        mat[i] = new int[cols];
        for (int j = 0; j < cols; ++j) mat[i][j] = i * cols + j + 1;
    }
    for (int i = 0; i < rows; ++i) {
        for (int j = 0; j < cols; ++j) std::cout << mat[i][j] << " ";
        std::cout << "\n";
    }
    for (int i = 0; i < rows; ++i) delete[] mat[i]; // 先释放每一行
    delete[] mat;                                   // 再释放行指针数组
    return 0;
}`,
              output: `1 2 3 
4 5 6 `
            }
          ]
        ),
        T('t6-4-3', '6.4.3', '深拷贝与浅拷贝',
          '当对象或结构体持有动态堆指针时，直接拷贝指针地址（浅拷贝）会埋下双重释放隐患。',
          [
            '==浅拷贝==：仅复制指针的值（内存地址），两个指针 ==共享同一块堆内存==，改一处另一处跟着变，释放两次直接崩溃！',
            '==深拷贝==：先 ==重新 `new` 一块大小相同的新堆内存==，再把原数据逐个复制过去，两者完全独立、互不干扰！'
          ],
          {
            title: 'deep_copy.cpp（动态数组深拷贝独立互不干扰）',
            code: String.raw`#include <iostream>
int main() {
    int n = 3;
    int* src = new int[n]{1, 2, 3};
    // 深拷贝：重新申请新空间再复制内容
    int* dst = new int[n];
    for (int i = 0; i < n; ++i) dst[i] = src[i];

    dst[0] = 99; // 修改副本不会影响原数组 src！
    std::cout << "src[0]=" << src[0] << ", dst[0]=" << dst[0] << "\n";
    delete[] src;
    delete[] dst;
    return 0;
}`,
            output: `src[0]=1, dst[0]=99`
          },
          [
            ['核心判别', '浅拷贝 vs 深拷贝什么时候会出事？', '只要数据成员==包含动态申请的堆指针==，默认逐成员赋值就是浅拷贝，极易引发悬空指针与重复 `delete`；后续第 10 章类的拷贝构造函数正是为此而生！']
          ],
          [
            { q: '对含动态堆指针的两个对象执行浅拷贝后，最严重的后果是？', opts: ['内存占用翻倍', '两指针指向同一堆块，析构时重复释放崩溃', '编译无法通过', '无法读取数据'], ans: 1, exp: '浅拷贝让两对象共享同一块堆地址，释放两次触发 Double Free 未定义行为。' },
            { q: '实现深拷贝的关键步骤是？', opts: ['`p2 = p1;`', '先重新申请独立内存空间，再逐元素复制数据', '直接 `delete p1;`', '把指针改成 `const`'], ans: 1, exp: '深拷贝必须分配属于副本自己的新内存并拷贝数据内容。' }
          ]
        )
      ]),

      S('s6-5', '6.5', '一些特殊指针', [
        T('t6-5-1', '6.5.1', '指针与 string',
          '既可以用 `std::string*` 指向 `string` 对象，也可以通过 `.c_str()` 获取其只读 C 风格字符指针。',
          [
            '通过 `std::string* ps = &s;` 访问成员时使用 ==箭头运算符 `ps->size()`==（等价于 `(*ps).size()`）。',
            '需要把 `std::string` 交给 C 接口时，调用 ==`s.c_str()`== 返回以 `\'\\0\'` 结尾的 `const char*`（不可修改，且 `s` 修改后该指针可能失效）。'
          ],
          {
            title: 'ptr_string.cpp（string 指针与 c_str() 接口）',
            code: String.raw`#include <cstring>
#include <iostream>
#include <string>
int main() {
    std::string s = "Hello";
    std::string* ps = &s;
    ps->append(" C++"); // 指针访问对象成员用 ->
    const char* raw = s.c_str();
    std::cout << *ps << " | strlen(c_str)=" << std::strlen(raw) << "\n";
    return 0;
}`,
            output: `Hello C++ | strlen(c_str)=9`
          },
          [
            ['符号对比', '点 `.` vs 箭头 `->`', '对象本身或引用用 ==点运算符 `s.size()`==；指向对象的指针用 ==箭头运算符 `ps->size()`==。']
          ],
          [
            { q: '已知 `std::string s = "abc", *p = &s;`，获取其长度的正确写法是？', opts: ['`p.size()`', '`p->size()`', '`*p.size()`', '`&p->size()`'], ans: 1, exp: '`.` 优先级高于 `*`，故指针访成员需写 `p->size()` 或 `(*p).size()`。' },
            { q: '`s.c_str()` 的返回类型是？', opts: ['`char*`', '`const char*`', '`std::string*`', '`void*`'], ans: 1, exp: '返回指向只读 C 风格字符串的 `const char*`，禁止外部直接篡改。' }
          ]
        ),
        T('t6-5-2', '6.5.2', '指针数组',
          '数组中的每一个元素都是指针，常用于高效管理多个不等长字符串（如菜单名、命令行参数 `argv`）。',
          [
            '定义格式：==`const char* names[3] = {"Tom", "Alice", "Bob"};`==（因为 `[]` 优先级高于 `*`，所以是“存指针的数组”）。',
            '相比二维字符数组 `char names[3][20]`，指针数组 ==不浪费多余空字节==，交换两串只需交换指针无需搬运字符！'
          ],
          {
            title: 'ptr_array_names.cpp（用指针数组管理不等长字符串）',
            code: String.raw`#include <iostream>
int main() {
    const char* langs[3] = {"C", "C++", "CUDA"};
    for (int i = 0; i < 3; ++i) {
        std::cout << i << ": " << langs[i] << "\n";
    }
    return 0;
}`,
            output: `0: C
1: C++
2: CUDA`
          },
          [
            ['经典辨析', '指针数组 `int* p[3]` vs 数组指针 `int (*p)[3]`', '==无括号 `int* p[3]`== 是**数组**（装着 3 个 `int*` 指针）；==有括号 `int (*p)[3]`== 是**指针**（指向含 3 个 `int` 的整行数组）！']
          ],
          [
            { q: '声明 `const char* menu[4];` 定义的 `menu` 本质是？', opts: ['指向字符数组的指针', '包含 4 个 `const char*` 指针的数组', '长度 4 的字符串', '函数指针'], ans: 1, exp: '`[]` 优先级高于 `*`，`menu` 先与 `[4]` 结合说明它是数组，元素类型是 `const char*`。' },
            { q: '`int (*p)[5];` 定义的 `p` 是？', opts: ['5 个 `int*` 组成的指针数组', '指向含 5 个 `int` 的一维数组的指针', '普通整型指针', '二级指针'], ans: 1, exp: '小括号强行让 `*` 先与 `p` 结合，故 `p` 是数组指针。' }
          ]
        ),
        T('t6-5-3', '6.5.3', '指向常量的指针和指针常量',
          '通过 `const` 与 `*` 的相对位置，精确锁定“指向的值不可改”或“指针指向不可改”。',
          [
            '黄金口诀：==以 `*` 为界，左定值、右定向==！',
            '==`const int* p`==（`const` 在 `*` 左，指向常量的指针）：==不能通过 `*p` 改值==，但 `p` 可以改指别的变量。',
            '==`int* const p = &a;`==（`const` 在 `*` 右，指针常量）：定义时必须初始化，==`p` 不能改指别处==，但可以通过 `*p` 改值！'
          ],
          {
            title: 'const_ptr.cpp（左定值 vs 右定向实测）',
            code: String.raw`#include <iostream>
int main() {
    int a = 10, b = 20;
    const int* p1 = &a; // 左定值：不能 *p1=30，但可改向
    p1 = &b;
    int* const p2 = &a; // 右定向：不能 p2=&b，但可改值
    *p2 = 30;
    std::cout << "*p1=" << *p1 << ", a=" << a << "\n";
    return 0;
}`,
            output: `*p1=20, a=30`
          },
          [
            ['全锁写法', '`const int* const p = &a;`', '`*` 两侧都有 `const`，既不能改 `*p` 的值，也不能让 `p` 改指其他变量。另外 `const int* p` 与 `int const* p` 完全等价！']
          ],
          [
            { q: '已知 `int a = 1, b = 2; const int* p = &a;`，以下操作合法的是？', opts: ['`*p = 5;`', '`p = &b;`', '`(*p)++;`', '均非法'], ans: 1, exp: '`const` 在 `*` 左侧锁定值，允许改变指针 `p` 自己的指向。' },
            { q: '定义“指针本身不能改指别处，但可以修改其所指整数”的正确声明是？', opts: ['`const int* p = &a;`', '`int const* p = &a;`', '`int* const p = &a;`', '`const int* const p = &a;`'], ans: 2, exp: '`const` 在 `*` 右侧锁定指针方向，不限制修改 `*p`。' }
          ]
        ),
        T('t6-5-4', '6.5.4', 'void 类型的指针',
          '通用无类型指针 `void*`，可以存放任意非 `const` 数据对象的地址。',
          [
            '任何普通数据指针（`int*`、`double*`、`char*`）均可 ==隐式赋给 `void*`==。',
            '限制：因为丢失了目标类型宽度，==`void*` 不能直接解引用 `*vp`，也不能做 `vp + 1` 算术运算==，使用前必须 `static_cast<T*>(vp)` 还原！'
          ],
          {
            title: 'void_ptr.cpp（通用地址容器与还原解引用）',
            code: String.raw`#include <iostream>
int main() {
    int x = 123;
    void* vp = &x; // 接收任意类型数据地址
    int* ip = static_cast<int*>(vp); // 必须还原类型才能解引用
    std::cout << "还原读取: " << *ip << "\n";
    return 0;
}`,
            output: `还原读取: 123`
          },
          [
            ['常见场景', '何时用到 `void*`？', '底层内存拷贝 `memcpy`、打印 `char*` 的十六进制地址（`static_cast<const void*>(str)`）以及通用回调上下文参数。']
          ],
          [
            { q: '已知 `int a = 10; void* vp = &a;`，以下哪项操作会编译报错？', opts: ['`cout << vp;`', '`int* p = static_cast<int*>(vp);`', '`cout << *vp;`', '`vp = nullptr;`'], ans: 2, exp: '`void*` 缺失类型长度信息，严禁直接解引用 `*vp`。' },
            { q: '要让 `void*` 重新指向具体类型并读取值，必须先？', opts: ['直接 `*vp`', '强制转换回原具体指针类型', '执行 `vp++`', '调用 `delete vp`'], ans: 1, exp: '必须通过 `static_cast<原类型*>(vp)` 恢复类型信息后再解引用。' }
          ]
        )
      ])
    ]
  });

  // ==================== 第7章 函数 ====================
  registerChapter({
    id: 'ch7',
    title: '第7章 函数',
    desc: '函数定义与原型、参数传递机制、复杂参数、递归调用、作用域生存期及重载内联。',
    sections: [
      L('t7-1', '7.1', '函数的定义',
        '把独立可复用的功能封装为命名代码块，由返回类型、函数名、形参列表和函数体四部分构成。',
        [
          '语法：`返回类型 函数名(类型1 形参1, 类型2 形参2) { 函数体; return 返回值; }`。',
          '无需返回数据时返回类型写 ==`void`==；非 `void` 函数 ==每条执行路径都必须有 `return`==。',
          '函数不能嵌套定义（不能在一个函数里面再定义另一个普通函数），但函数之间可以互相调用。'
        ],
        {
          title: 'func_def.cpp（定义有返回值函数与 void 函数）',
          code: String.raw`#include <iostream>
int square(int x) { return x * x; }

void printLine(int n) {
    for (int i = 0; i < n; ++i) std::cout << "-";
    std::cout << "\n";
}

int main() {
    printLine(12);
    std::cout << "6 的平方 = " << square(6) << "\n";
    return 0;
}`,
          output: `------------
6 的平方 = 36`
        },
        [
          ['特殊语句', '形参声明不能合并类型', '不能写成 `int add(int a, b)`！==每个形参都必须单独写出完整类型==：`int add(int a, int b)`。']
        ],
        [
          { q: '以下函数头部定义写法完全正确的是？', opts: ['`int max(int a, b)`', '`void show(int x); { cout << x; }`', '`double area(double w, double h)`', '`int f() { }`（无 return）'], ans: 2, exp: '每个形参都须自带类型，定义头后不能加分号，非 `void` 须有 `return`。' },
          { q: '关于 `void` 类型函数，下列说法正确的是？', opts: ['不能出现 `return;` 语句', '可以写 `return;` 提前结束函数，但不能带返回值', '必须写 `return 0;`', '不能有形参'], ans: 1, exp: '`void` 函数中写空 `return;` 可提前返回调用处。' }
        ]
      ),

      S('s7-2', '7.2', '函数的调用与原型声明', [
        T('t7-2-1', '7.2.1', '函数的调用',
          '调用函数时系统在栈区为其开辟独立栈帧，保存返回地址与局部变量，执行完毕自动弹栈返回。',
          [
            '调用处传入的是 ==实参（Argument）==，用来初始化被调函数的 ==形参（Parameter）==。',
            '底层机制：执行调用时把返回地址和局部变量压入 ==调用栈帧（Call Stack Frame）==；遇到 `return` 时带回结果并销毁本次栈帧。'
          ],
          {
            title: 'func_call.cpp（函数调用执行流与栈帧回收）',
            code: String.raw`#include <iostream>
int add(int a, int b) {
    int sum = a + b; // sum 位于 add 的栈帧，返回即销毁
    return sum;
}
int main() {
    int res = add(3 + 4, 10); // 实参可为任意表达式
    std::cout << "res = " << res << "\n";
    return 0;
}`,
            output: `res = 17`
          },
          [
            ['注意顺序', '函数实参的求值顺序未指定', '如 `f(i++, i++)` 中左右两个实参谁先算由编译器决定（未定义行为），==绝不要在同一次调用的多个实参里修改同一变量==！']
          ],
          [
            { q: '函数调用时，被调函数内部局部变量的内存分配在哪个区域？', opts: ['只读代码段', '堆区', '栈区（调用栈帧）', '硬盘'], ans: 2, exp: '每次函数调用都在栈区压入新栈帧存放形参与局部自动变量，返回即自动释放。' },
            { q: '以下哪项不能作为函数调用时的实参？', opts: ['常量 `10`', '变量 `x`', '表达式 `a + b`', '类型名 `int`'], ans: 3, exp: '普通函数的实参必须是具体的值或对象，不能传类型名。' }
          ]
        ),
        T('t7-2-2', '7.2.2', '函数的参数传递机制',
          '核心区分值传递、引用传递与地址传递，决定函数内能否修改外部实参及是否产生拷贝。',
          [
            '==值传递 `void f(int x)`==：形参是实参的 ==独立拷贝副本==，函数内修改 `x` ==不影响外部实参==。',
            '==引用传递 `void f(int& x)`==：形参直接作为 ==外部实参的别名==（共享同一内存地址），零拷贝且可直接修改实参！',
            '==const 引用 `void f(const T& x)`==：==零拷贝 + 只读保护==，还能接收字面量与临时对象，是大对象只读传参的最佳实践！'
          ],
          {
            title: 'param_pass.cpp（值传递 vs 引用传递 swap 对比）',
            code: String.raw`#include <iostream>
void swapVal(int a, int b)  { int t = a; a = b; b = t; } // 仅换副本
void swapRef(int& a, int& b){ int t = a; a = b; b = t; } // 真换实参

int main() {
    int x = 10, y = 20;
    swapVal(x, y);
    std::cout << "值传递后:   x=" << x << ", y=" << y << "\n";
    swapRef(x, y);
    std::cout << "引用传递后: x=" << x << ", y=" << y << "\n";
    return 0;
}`,
            output: `值传递后:   x=10, y=20
引用传递后: x=20, y=10`
          },
          [
            ['典型易混', '`T&`（非 const 引用）vs `const T&`', '非 `const` 引用 `int&` ==只能绑定具名变量（左值）==，不能传字面量 `10`；而 ==`const int&` 既能绑定变量又能绑定字面量与表达式 `a + b`==！']
          ],
          [
            { q: '调用 `void addOne(int x) { x++; }` 传入 `int a = 5; addOne(a);` 后 `a` 等于？', opts: ['`6`', '`5`', '`0`', '编译错'], ans: 1, exp: '值传递只改形参副本 `x`，不影响实参 `a`。' },
            { q: '若函数声明为 `void f(int& x);`，以下哪条调用会编译报错？', opts: ['`int a = 1; f(a);`', '`f(10);`', '`int b = 2; int& r = b; f(r);`', '`int arr[2]={1,2}; f(arr[0]);`'], ans: 1, exp: '非 `const` 左值引用不能绑定常量字面量 `10`。' }
          ]
        ),
        T('t7-2-3', '7.2.3', '函数原型声明',
          '在调用函数之前提前告知编译器函数的返回类型与形参类型，使函数定义可放在 `main()` 之后或独立 `.cpp` 中。',
          [
            '原型格式：==`返回类型 函数名(参数类型列表);`==（末尾有分号 `;`，形参名可省略但建议保留增强可读性）。',
            '作用：编译期检查 ==实参个数与类型是否匹配==，并允许多个 `.cpp` 通过头文件共享函数接口。'
          ],
          {
            title: 'prototype.cpp（先声明、main 中调用、末尾定义）',
            code: String.raw`#include <iostream>
int maxOfTwo(int a, int b); // 函数原型声明（末尾带分号）

int main() {
    std::cout << "较大值 = " << maxOfTwo(18, 27) << "\n";
    return 0;
}

int maxOfTwo(int a, int b) { return a > b ? a : b; }`,
            output: `较大值 = 27`
          },
          [
            ['容易忽略', '原型声明与函数定义必须严格一致', '函数声明允许重复多次，但==定义只能有一次==；声明和定义的返回类型、参数个数和类型必须完全匹配，否则链接阶段报未定义引用！']
          ],
          [
            { q: '函数原型声明与函数定义头部最明显的语法区别是？', opts: ['原型不能写返回类型', '原型末尾必须加分号 `;` 且无函数体', '原型必须写在 `main` 后面', '原型不能写形参名'], ans: 1, exp: '原型声明只给出签名以分号结束，不包含 `{}` 函数体。' },
            { q: '以下合法的函数原型声明是？', opts: ['`int add(int, int);`', '`int add(a, b);`', '`add(int a, int b);`', '`int add(int a, int b)`'], ans: 0, exp: '原型声明中形参名可省略，但返回类型、参数类型与末尾分号均不可省略。' }
          ]
        )
      ]),

      S('s7-3', '7.3', '函数与一些复杂类型参数', [
        T('t7-3-1', '7.3.1', '函数与指针型参数',
          '向函数传递变量地址 `int*`，函数内通过解引用 `*p` 读写外部数据，且允许传 `nullptr` 表示可选。',
          [
            '指针本身依然是 ==按值传递地址副本==，通过 `*p` 可以修改外部目标变量。',
            '如果需要在函数内 ==修改外部指针变量自己的指向==，必须传 ==指针的引用 `int*& p`== 或 ==二级指针 `int** pp`==！'
          ],
          {
            title: 'func_ptr_param.cpp（用指针参数同时返回商和余数）',
            code: String.raw`#include <iostream>
bool divMod(int a, int b, int* q, int* r) {
    if (b == 0 || !q || !r) return false;
    *q = a / b;
    *r = a % b;
    return true;
}
int main() {
    int quot = 0, rem = 0;
    if (divMod(17, 5, &quot, &rem)) {
        std::cout << "17 / 5 = " << quot << " 余 " << rem << "\n";
    }
    return 0;
}`,
            output: `17 / 5 = 3 余 2`
          },
          [
            ['典型易混', '`void f(int* p)` 中写 `p = nullptr;` 能把外面指针置空吗？', '==不能！== `p` 只是实参指针的地址拷贝，改 `p` 自己不影响外面；想把外面指针改空必须写成 `void f(int*& p)`！']
          ],
          [
            { q: '函数 `void reset(int* p) { *p = 0; p = nullptr; }`，执行 `int x = 5, *ptr = &x; reset(ptr);` 后？', opts: ['`x=0, ptr=nullptr`', '`x=0, ptr` 仍指向 `x`', '`x=5, ptr=nullptr`', '`x=5, ptr` 指向 `x`'], ans: 1, exp: '`*p = 0` 改了外部 `x`，但 `p = nullptr` 只改了形参指针副本，`ptr` 仍指向 `x`。' },
            { q: '若只希望函数读取指针所指数据而不允许修改它，形参应声明为？', opts: ['`int* p`', '`const int* p`', '`int* const p`', '`void* p`'], ans: 1, exp: '`const` 在 `*` 左侧禁止通过 `*p` 修改目标数据。' }
          ]
        ),
        T('t7-3-2', '7.3.2', '函数与数组型参数',
          '原生数组作为函数形参时会退化为首元素指针，因此必须额外传入元素个数 `n`。',
          [
            '一维数组形参 `void f(int a[], int n)` 与 ==`void f(int* a, int n)` 完全等价==！函数内修改 `a[i]` ==直接修改原数组==。',
            '因为退化为指针，函数内 ==`sizeof(a)` 等于 8（指针大小）而非数组总字节==，所以必须把长度 `n` 一起传入！',
            '二维数组作形参必须写明列数：`void f(int m[][3], int rows)`；只读遍历加 `const int a[]`。'
          ],
          {
            title: 'func_arr_param.cpp（数组传参求和与退化验证）',
            code: String.raw`#include <iostream>
int sumArray(const int a[], int n) {
    int s = 0;
    for (int i = 0; i < n; ++i) s += a[i];
    return s;
}
int main() {
    int nums[5] = {2, 4, 6, 8, 10};
    std::cout << "数组和 = " << sumArray(nums, 5) << "\n";
    return 0;
}`,
            output: `数组和 = 30`
          },
          [
            ['极易踩坑', '形参写 `int a[10]` 编译器会检查长度必须是 10 吗？', '==完全不会！== 括号里的 `10` 会被编译器直接忽略，它仍退化为普通 `int* a`，传 3 个元素或 50 个元素的数组都能编译通过。']
          ],
          [
            { q: '在 64 位系统下，函数 `void f(int a[10]) { cout << sizeof(a); }` 被调用时输出？', opts: ['`40`', '`10`', '`8`', '`4`'], ans: 2, exp: '形参 `int a[10]` 已退化为 `int* a`，故 `sizeof(a)` 为指针大小 `8`。' },
            { q: '在函数内修改形参数组元素 `a[0] = 99;`，主调函数的原数组会？', opts: ['保持不变', '同步变为 `99`', '触发编译错误', '只改前一半'], ans: 1, exp: '数组传参本质传递首地址，函数内修改直接作用于原数组内存。' }
          ]
        ),
        T('t7-3-3', '7.3.3', '函数与 string 型参数',
          '`std::string` 是类对象，传参方式直接影响性能与安全性。',
          [
            '==只读不改==：优先使用 ==`const std::string& s`==（零拷贝 + 可直接传 `"hello"` 字面量）。',
            '==需要修改外部原字符串==：使用 ==`std::string& s`==；尽量避免无意义的按值传参 `std::string s`（会复制整个字符串）。'
          ],
          {
            title: 'func_string_param.cpp（const string& 只读与 string& 修改）',
            code: String.raw`#include <iostream>
#include <string>
void shout(std::string& s) { s += "!!!"; }
void show(const std::string& s) { std::cout << s << " (len=" << s.size() << ")\n"; }

int main() {
    std::string msg = "Hello";
    shout(msg);
    show(msg);
    show("直接传字面量也合法"); // const string& 支持临时对象
    return 0;
}`,
            output: `Hello!!! (len=8)
直接传字面量也合法 (len=27)`
          },
          [
            ['对比总结', 'C 字符数组传参 vs `std::string` 传参', '`std::string` 自带 `.size()` 长度信息，==不会像原生数组那样退化丢长度==，配合 `const string&` 既安全又高效。']
          ],
          [
            { q: '函数只需读取一个很长的 `std::string` 并打印它，最佳形参写法是？', opts: ['`std::string s`', '`std::string& s`', '`const std::string& s`', '`char s[100]`'], ans: 2, exp: '`const std::string&` 既避免了深拷贝开销，又防止函数误修改原串，还能接字面量。' },
            { q: '把 `"abc"` 传给 `void f(std::string& s)` 会？', opts: ['正常运行', '编译报错（非 const 引用不能绑定临时 string）', '自动转为只读', '只传首字母'], ans: 1, exp: '`"abc"` 隐式生成的临时 `std::string` 是右值，只能绑定到 `const std::string&`。' }
          ]
        )
      ]),

      S('s7-4', '7.4', '嵌套调用和递归调用', [
        T('t7-4-1', '7.4.1', '嵌套调用',
          '在执行函数 A 的过程中调用函数 B（甚至 B 再调 C），遵循「后调用、先返回」的栈次序。',
          [
            'C++ 允许 ==函数的嵌套调用==，但 ==不允许函数的嵌套定义==。',
            '调用顺序若为 `main → A → B`，则返回销毁栈帧的顺序严格相反：`B → A → main`（LIFO 后进先出）。'
          ],
          {
            title: 'nested_call.cpp（观察嵌套调用进出次序）',
            code: String.raw`#include <iostream>
int square(int x) { return x * x; }
int sumOfSquares(int a, int b) { return square(a) + square(b); }

int main() {
    std::cout << "3² + 4² = " << sumOfSquares(3, 4) << "\n";
    return 0;
}`,
            output: `3² + 4² = 25`
          },
          [
            ['概念区分', '嵌套调用 vs 嵌套定义', '在一个函数体里==调用==另一个函数叫嵌套调用（完全合法且常用）；在一个函数体里==定义==另一个普通函数叫嵌套定义（C++ 禁止）。']
          ],
          [
            { q: '关于 C++ 函数的嵌套，下列说法正确的是？', opts: ['既可以嵌套定义，也可以嵌套调用', '不能嵌套定义，但可以嵌套调用', '不能嵌套调用，但可以嵌套定义', '两者都禁止'], ans: 1, exp: '普通函数都是平级定义的，不可嵌套定义，但可任意层次嵌套调用。' },
            { q: '若 `main` 调用 `f1`，`f1` 调用 `f2`，最先结束返回的函数是？', opts: ['`main`', '`f1`', '`f2`', '同时结束'], ans: 2, exp: '调用栈遵循后进先出，最深层的 `f2` 最先返回。' }
          ]
        ),
        T('t7-4-2', '7.4.2', '递归调用',
          '函数直接或间接调用自身，用更小规模的同类子问题求解大问题。',
          [
            '写出正确递归必须具备两大核心：① ==递归出口（基准条件 Base Case）==；② ==向出口收敛的递推关系==。',
            '每次递归都在栈上开辟 ==全新独立栈帧==（各层局部变量互不干扰）；递归过深或缺少出口会触发 ==栈溢出（Stack Overflow）==！'
          ],
          {
            title: 'recursion.cpp（阶乘与递归「归来」逆序输出二进制）',
            code: String.raw`#include <iostream>
long long fact(int n) {
    if (n <= 1) return 1;        // 递归出口
    return n * fact(n - 1);      // 递推关系
}
void printBin(int n) {
    if (n > 1) printBin(n / 2);  // 先递归高位
    std::cout << (n % 2);        // 弹栈归来时逆序打印！
}
int main() {
    std::cout << "5! = " << fact(5) << ", 13 的二进制 = ";
    printBin(13);
    std::cout << "\n";
    return 0;
}`,
            output: `5! = 120, 13 的二进制 = 1101`
          },
          [
            ['阅读题技巧', '输出在递归前 vs 输出在递归后', '打印语句写在==递归调用之前==按压栈顺序（从大到小）输出；写在==递归调用之后==等触底反弹弹栈时按完全逆序输出！']
          ],
          [
            { q: '执行下面递归函数 `f(3)` 的输出结果是？', code: String.raw`void f(int n) {
    if (n == 0) return;
    f(n - 1);
    cout << n;
}`, opts: ['`321`', '`123`', '`3210`', '`0123`'], ans: 1, exp: '输出语句在递归调用之后，等 `n=0` 返回后依次从内向外输出 `1`、`2`、`3`。' },
            { q: '递归函数如果漏写了终止条件（出口），运行时通常会发生？', opts: ['自动返回 0', '编译报错', '无限压栈导致栈溢出崩溃', '只执行一次'], ans: 2, exp: '不断创建新栈帧耗尽栈内存，引发 Stack Overflow 崩溃。' }
          ],
          [
            {
              tag: '最大公约数',
              title: 'gcd_lcm.cpp（欧几里得辗转相除法递归求 GCD 与 LCM）',
              desc: '核心公式：`gcd(a, b) = gcd(b, a % b)`，`b == 0` 时返回 `a`；求最小公倍数先除后乘防溢出！',
              code: String.raw`#include <iostream>
int gcd(int a, int b) {
    return (b == 0) ? a : gcd(b, a % b);
}
int lcm(int a, int b) { return a / gcd(a, b) * b; }

int main() {
    std::cout << "gcd(48, 18)=" << gcd(48, 18)
              << ", lcm(48, 18)=" << lcm(48, 18) << "\n";
    return 0;
}`,
              output: `gcd(48, 18)=6, lcm(48, 18)=144`
            },
            {
              tag: '经典汉诺塔',
              title: 'hanoi.cpp（三柱汉诺塔递归搬运全过程）',
              desc: '将 `n` 个盘子从 `from` 经 `aux` 移到 `to`：先移上 `n-1` 个到 `aux`，再移底盘到 `to`，最后把 `n-1` 个从 `aux` 移到 `to`（共需 `2^n - 1` 步）。',
              code: String.raw`#include <iostream>
void hanoi(int n, char from, char aux, char to) {
    if (n == 1) {
        std::cout << from << " -> " << to << "\n";
        return;
    }
    hanoi(n - 1, from, to, aux);
    std::cout << from << " -> " << to << "\n";
    hanoi(n - 1, aux, from, to);
}
int main() {
    hanoi(3, 'A', 'B', 'C');
    return 0;
}`,
              output: `A -> C
A -> B
C -> B
A -> C
B -> A
B -> C
A -> C`
            },
            {
              tag: '记忆化优化',
              title: 'fib_memo.cpp（记忆化递归将斐波那契从 O(2^n) 降至 O(n)）',
              desc: '用数组缓存已算过的子问题结果，避免指数级重复压栈计算。',
              code: String.raw`#include <iostream>
#include <vector>
long long fib(int n, std::vector<long long>& memo) {
    if (n <= 1) return n;
    if (memo[n] != -1) return memo[n]; // 命中缓存直接返回！
    return memo[n] = fib(n - 1, memo) + fib(n - 2, memo);
}
int main() {
    int n = 40;
    std::vector<long long> memo(n + 1, -1);
    std::cout << "fib(40) = " << fib(n, memo) << "\n";
    return 0;
}`,
              output: `fib(40) = 102334155`
            }
          ]
        )
      ]),

      S('s7-5', '7.5', '作用域和生存期', [
        T('t7-5-1', '7.5.1', '作用域',
          '标识符在源代码中“可见且可被访问”的区域范围，属于编译期概念。',
          [
            '常见四大作用域：==块（局部）作用域== `{...}`、==函数原型作用域==、==文件（全局）作用域==、==命名空间/类作用域==。',
            '==名字遮蔽（Shadowing）==：内层块定义了与外层同名的变量时，内层暂时盖住外层变量；可用 ==`::x`== 穿透访问全局变量。'
          ],
          {
            title: 'scope_shadow.cpp（块作用域遮蔽与 :: 访问全局）',
            code: String.raw`#include <iostream>
int x = 100; // 全局作用域
int main() {
    int x = 10; // 遮蔽了全局 x
    {
        int x = 1; // 遮蔽了 main 中的 x
        std::cout << "内层=" << x << ", 全局=" << ::x << "\n";
    }
    std::cout << "回到 main 层 x=" << x << "\n";
    return 0;
}`,
            output: `内层=1, 全局=100
回到 main 层 x=10`
          },
          [
            ['极易手滑', '分支内误加类型导致修改失败', '外层有 `int ans = 0;`，在 `if` 里手滑写成 `int ans = 5;` 是新建并遮蔽了局部变量，出了 `if` 外层 `ans` 依然是 `0`！']
          ],
          [
            { q: '当局部变量与全局变量同名时，在函数内直接访问被遮蔽的全局变量 `g` 应写？', opts: ['`global.g`', '`::g`', '`std::g`', '`*g`'], ans: 1, exp: '一元作用域解析符 `::g` 专用于访问全局作用域中的标识符。' },
            { q: '函数形参的作用域是？', opts: ['整个程序', '仅限该函数体内部', '所有头文件', '仅 `main` 函数'], ans: 1, exp: '形参本质上属于该函数的局部变量，仅在函数体内可见。' }
          ]
        ),
        T('t7-5-2', '7.5.2', '局部变量与全局变量',
          '按定义位置区分局部变量（函数/块内）与全局变量（所有函数之外）。',
          [
            '==局部变量==：定义在函数或 `{}` 内，仅本块可见，==未初始化值为随机垃圾==。',
            '==全局变量==：定义在所有函数外，从定义点至文件尾均可见，==系统自动零初始化==；但滥用全局变量会破坏模块独立性，应谨慎使用。'
          ],
          {
            title: 'local_global.cpp（默认初始化差异）',
            code: String.raw`#include <iostream>
int g_count; // 全局变量自动初始化为 0
void bump() { ++g_count; }

int main() {
    int local = 0; // 局部变量必须手动初始化
    bump(); bump();
    std::cout << "g_count=" << g_count << ", local=" << local << "\n";
    return 0;
}`,
            output: `g_count=2, local=0`
          },
          [
            ['多文件共享', '`extern` 声明外部全局变量', '想在 `b.cpp` 里使用 `a.cpp` 定义的全局变量 `g`，须在 `b.cpp` 写 ==`extern int g;`==（切勿带 `= 0`，带初值就变成重复定义了！）。']
          ],
          [
            { q: '未显式赋初值的全局变量 `int g;`，程序启动时它的值是？', opts: ['随机垃圾值', '`0`', '`-1`', '编译报错'], ans: 1, exp: '位于静态数据区 `.bss` 的全局变量由系统自动清零。' },
            { q: '在另一个源文件中声明引用已存在的全局变量 `int total;` 应写？', opts: ['`static int total;`', '`extern int total;`', '`extern int total = 0;`', '`const int total;`'], ans: 1, exp: '`extern` 不带初值表示外部引用声明，不会重新分配存储空间。' }
          ]
        ),
        T('t7-5-3', '7.5.3', '变量的生存期',
          '变量在运行期间从分配内存到释放内存的存活时间，重点掌握 `static` 局部静态变量！',
          [
            '==自动（动态）生存期==：普通局部变量存在栈区，==进块诞生、出块立刻销毁==，每次调用都重新初始化。',
            '==静态生存期==：全局变量与 ==`static` 局部静态变量== 存在静态区，==存活贯穿整个程序运行始终==！',
            '期末必背：`static int cnt = 0;` ==只在第一次进入函数时初始化一次==，离开函数后值被完整保留供下次调用继续使用！'
          ],
          {
            title: 'static_lifetime.cpp（普通局部变量 vs static 局部静态变量）',
            code: String.raw`#include <iostream>
void counter() {
    int a = 0;        // 每次调用都重置为 0
    static int s = 0; // 仅首次调用初始化为 0，之后持续累加！
    ++a; ++s;
    std::cout << "a=" << a << ", s=" << s << "\n";
}
int main() {
    counter(); counter(); counter();
    return 0;
}`,
            output: `a=1, s=1
a=1, s=2
a=1, s=3`
          },
          [
            ['概念区分', '作用域（空间）vs 生存期（时间）', '局部 `static` 变量==作用域依然局限在函数内部==（外面不能直接访问它），但它的==生存期延长到了整个程序结束==！']
          ],
          [
            { q: '连续调用 3 次 `int f() { static int x = 1; x *= 2; return x; }`，第 3 次返回？', opts: ['`2`', '`4`', '`8`', '`6`'], ans: 2, exp: '`x` 只在首次初始化为 `1`，3 次调用依次变为 `2 -> 4 -> 8`。' },
            { q: '关于函数内的 `static` 局部变量，下列说法错误的是？', opts: ['未赋初值时默认自动初始化为 `0`', '函数返回后它的内存不会被释放', '在函数外部可以直接通过名字访问它', '初始化语句仅执行一次'], ans: 2, exp: '`static` 延长的是生存期，并没有扩大局部作用域，函数外仍不可见。' }
          ]
        )
      ]),

      S('s7-6', '7.6', '函数的其他机制', [
        T('t7-6-1', '7.6.1', '形参默认值',
          '为函数形参指定缺省值，调用时若省略对应尾部实参则自动采用默认值。',
          [
            '==右对齐铁律==：默认参数必须 ==从右向左连续设置==（如 `void f(int a, int b = 2, int c = 3)` 合法，`void f(int a = 1, int b)` 非法）。',
            '调用传参 ==从左向右依次匹配==，不能跳过中间参数单独传右边的。',
            '声明与定义分离时，==默认值只能写在函数声明处==，定义处绝不可重复写！'
          ],
          {
            title: 'default_args.cpp（形参默认值规范写法）',
            code: String.raw`#include <iostream>
int power(int base, int exp = 2); // 默认值仅写在声明处

int main() {
    std::cout << "power(5)   = " << power(5) << "\n";
    std::cout << "power(2,5) = " << power(2, 5) << "\n";
    return 0;
}
int power(int base, int exp) { // 定义处不再写 = 2
    int res = 1;
    for (int i = 0; i < exp; ++i) res *= base;
    return res;
}`,
            output: `power(5)   = 25
power(2,5) = 32`
          },
          [
            ['高频易错', '默认参数与函数重载撞车', '同时写 `void f(int a)` 和 `void f(int a, int b = 0)` 时，调用 `f(5)` 会引发==调用二义性编译报错==！']
          ],
          [
            { q: '以下带有默认参数的函数声明中，**合法**的是？', opts: ['`void f(int a = 1, int b);`', '`void f(int a, int b = 2, int c);`', '`void f(int a, int b = 2, int c = 3);`', '`void f(int a = 1, int b = 2, int c);`'], ans: 2, exp: '默认参数必须严格从右向左连续设置，不能右侧无默认值而左侧有默认值。' },
            { q: '若前置声明已写 `void g(int x = 10);`，下方定义处应写？', opts: ['`void g(int x = 10) {}`', '`void g(int x) {}`', '`void g(int x = 20) {}`', '两边都必须写 `= 10`'], ans: 1, exp: '同一作用域中声明与定义不能重复指定默认参数，定义处应省略 `= 10`。' }
          ]
        ),
        T('t7-6-2', '7.6.2', '函数的重载',
          '同一作用域内允许多个同名函数，只要它们的形参列表不同，编译器自动按实参类型匹配。',
          [
            '构成重载的条件：形参 ==个数不同、类型不同、或顺序不同==（满足其一即可）。',
            '期末必背：==仅返回值类型不同绝对不能构成重载==！编译器底层通过将函数名与参数类型编码（名字修饰 Name Mangling）来区分不同重载。'
          ],
          {
            title: 'overload.cpp（同名函数按参数个数与类型自动匹配）',
            code: String.raw`#include <iostream>
int add(int a, int b)          { return a + b; }
double add(double a, double b) { return a + b; }
int add(int a, int b, int c)   { return a + b + c; }

int main() {
    std::cout << add(2, 3) << ", " << add(1.5, 2.5) << ", " << add(1, 2, 3) << "\n";
    return 0;
}`,
            output: `5, 4, 6`
          },
          [
            ['易混辨析', '顶层 `const` vs 底层 `const` 能否重载', '值传递 `void f(int)` 与 `void f(const int)` ==不能重载==（等价重定义）；但引用/指针的底层 `const` 如 `void f(int&)` 与 `void f(const int&)` ==可以构成重载==！']
          ],
          [
            { q: '以下哪一对函数声明**不能**构成合法的函数重载？', opts: ['`int f(int);` 与 `double f(double);`', '`void f(int);` 与 `void f(int, int);`', '`int f(int);` 与 `double f(int);`', '`void f(int, double);` 与 `void f(double, int);`'], ans: 2, exp: '两者参数列表完全相同，仅返回值类型不同，无法构成重载。' },
            { q: 'C++ 编译器在编译阶段区分重载函数的底层技术称为？', opts: ['垃圾回收', '名字修饰（Name Mangling）', '动态联编', '宏替换'], ans: 1, exp: '编译器把函数名和参数类型列表编码为唯一符号名供链接器区分。' }
          ]
        ),
        T('t7-6-3', '7.6.3', '内联函数',
          '使用 `inline` 修饰短小高频函数，建议编译器在调用点直接展开代码，省去函数调用栈开销。',
          [
            '语法：在函数定义前加 ==`inline`==（如 `inline int max2(int a, int b) { return a > b ? a : b; }`）。',
            '适用对象：==短小（几行代码）、调用频繁、不含复杂循环或递归==的函数；注意 `inline` 只是对编译器的==建议==，最终是否展开由编译器决定。'
          ],
          {
            title: 'inline_fn.cpp（inline 内联替代不安全宏）',
            code: String.raw`#include <iostream>
inline int square(int x) { return x * x; }

int main() {
    int k = 3;
    std::cout << "square(2+3) = " << square(2 + 3) << "\n";
    std::cout << "square(++k) = " << square(++k) << ", k=" << k << "\n";
    return 0;
}`,
            output: `square(2+3) = 25
square(++k) = 16, k=4`
          },
          [
            ['核心优势', '`inline` 函数 vs 带参宏 `#define`', '两者都旨在消除调用开销，但 ==`inline` 在编译期做完整类型检查、实参只求值一次==；带参宏只是预处理文本替换，极易因缺括号或 `++k` 引发严重 Bug！']
          ],
          [
            { q: '下列关于 `inline` 内联函数的说法，正确的是？', opts: ['递归函数非常适合声明为内联函数', '内联函数用空间换时间，减少函数调用压栈开销', '内联函数不做参数类型检查', '加了 `inline` 编译器就绝对强制展开'], ans: 1, exp: '内联在调用处展开代码（略增体积换取更快速度），但仅是建议，通常不适合复杂循环和递归。' },
            { q: '相比 `#define SQ(x) x*x`，`inline int sq(int x)` 的最大优点是？', opts: ['不需要分号', '有严格类型检查且不会产生宏展开优先级/副作用坑', '可以跨语言调用', '能返回多个值'], ans: 1, exp: '内联函数保留了普通函数的全部语法与类型安全性。' }
          ]
        ),
        T('t7-6-4', '7.6.4', '函数返回多值的方法总结',
          'C++ `return` 每次只能返回一个对象，工程与考试中常用四大方案优雅带回多个结果。',
          [
            '① ==引用参数 / 指针参数==（最传统）：把额外结果通过 `int& outMax, int& outMin` 带出。',
            '② ==返回结构体 `struct`==（最清晰易读）：打包成有字段名的结构体直接 `return`。',
            '③ ==返回 `std::pair` / `std::tuple` + C++17 结构化绑定==：`auto [mn, mx] = minMax(a, n);` 极其简洁！'
          ],
          {
            title: 'multi_return.cpp（C++17 结构化绑定接收多返回值）',
            code: String.raw`#include <iostream>
#include <utility>
// 方式1：用 std::pair 打包两个值返回
std::pair<int, int> minMax(const int a[], int n) {
    int mn = a[0], mx = a[0];
    for (int i = 1; i < n; ++i) {
        if (a[i] < mn) mn = a[i];
        if (a[i] > mx) mx = a[i];
    }
    return {mn, mx};
}
int main() {
    int a[] = {7, 2, 9, 4};
    auto [lo, hi] = minMax(a, 4); // C++17 结构化绑定拆包！
    std::cout << "最小=" << lo << ", 最大=" << hi << "\n";
    return 0;
}`,
            output: `最小=2, 最大=9`
          },
          [
            ['避坑提醒', '绝对不能返回局部数组的指针或局部变量的引用', '要返回多个结果请按值返回 `struct` / `pair` / `vector`，或通过外部传入的引用参数写回！']
          ],
          [
            { q: '需要从函数同时返回“姓名、总分、平均分”三个不同类型结果，可读性最好的方式是？', opts: ['用全局变量传递', '定义一个包含这三个成员的 `struct` 按值返回', '写三条 `return` 语句', '把它们拼成一个整数'], ans: 1, exp: '自定义语义清晰的 `struct` 返回，字段名一目了然且零副作用。' },
            { q: 'C++17 中可以用什么语法把函数返回的 `std::pair<int, int>` 直接拆成两个变量 `a, b`？', opts: ['`auto [a, b] = func();`', '`int a, b = func();`', '`pair(a, b) = func();`', '`return a, b;`'], ans: 0, exp: 'C++17 的结构化绑定 `auto [a, b] = ...;` 可直接拆包 `pair`、`tuple` 和结构体。' }
          ]
        )
      ])
    ]
  });
})();
