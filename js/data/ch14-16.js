// 第14章 标准模板库(STL) / 第15章 人工智能基础 / 第16章 C++在深度学习中的应用 / 附录A ASCII码表
(function () {
  const { registerChapter, S, L, T } = window.CPP_BOOK;

  // ==================== 第14章 标准模板库（STL） ====================
  registerChapter({
    id: 'ch14',
    title: '第14章 标准模板库（STL）',
    desc: '容器（array/vector/list/map/set）、迭代器分类与 STL 通用算法体系。',
    sections: [
      L('t14-1', '14.1', 'STL 概述',
        'STL（Standard Template Library）是 C++ 标准库核心，以“容器 + 迭代器 + 算法”三大组件彻底解耦数据结构与操作！',
        [
          'STL 六大组件核心铁三角：==容器（存数据）+ 迭代器（泛型指针桥梁）+ 算法（处理数据）==，外加仿函数、适配器、空间配置器。',
          '解耦奇迹：$M$ 种容器配 $N$ 种算法，通过统一迭代器接口只需实现 ==$M + N$ 份代码==，而非 $M \\times N$ 份！'
        ],
        {
          title: 'stl_overview.cpp（容器 + 迭代器 + 算法三剑客协同）',
          code: String.raw`#include <algorithm>
#include <iostream>
#include <vector>
int main() {
    std::vector<int> v = {4, 1, 3, 2};     // 1. 容器
    std::sort(v.begin(), v.end());         // 2. 迭代器区间 -> 3. 算法
    for (int x : v) std::cout << x << " ";
    std::cout << "\n";
    return 0;
}`,
          output: `1 2 3 4 `
        },
        [
          ['区间规范', 'STL 所有区间都是左闭右开 `[begin, end)`', '`begin()` 指向首元素，`end()` 指向==尾元素后面的哨兵位置==，绝不能解引用 `*v.end()`！']
        ],
        [
          { q: 'STL 中将“容器”与“算法”无缝连接解耦的核心桥梁是？', opts: ['宏定义', '迭代器（Iterator）', '全局变量', '继承'], ans: 1, exp: '迭代器提供类似指针的统一访问接口，让算法独立于具体容器结构。' },
          { q: 'STL 中容器的 `end()` 返回的迭代器指向？', opts: ['最后一个有效元素', '最后一个有效元素的下一个哨兵位置', '首元素', '空指针 0'], ans: 1, exp: 'STL 采用左闭右开区间 `[begin, end)`，`end()` 是尾后哨兵。' }
        ]
      ),

      S('s14-2', '14.2', '容器', [
        T('t14-2-1', '14.2.1', '容器的分类',
          'STL 容器按数据组织方式分为「顺序容器」「关联容器」与「容器适配器」三大阵营。',
          [
            '==顺序容器==（按插入位置排列）：`array`、`vector`、`deque`、`list`、`forward_list`。',
            '==关联容器==（按键 Key 高效查找）：有序红黑树 ==`map`/`multimap`/`set`/`multiset`==（$O(\\log n)$）与无序哈希表 ==`unordered_map`/`unordered_set`==（均摊 $O(1)$）。',
            '==容器适配器==（封装底层容器改接口）：`stack`（栈 LIFO）、`queue`（队列 FIFO）、`priority_queue`（优先队列/堆）。'
          ],
          {
            title: 'container_kinds.cpp（常用容器选型速览）',
            code: String.raw`#include <iostream>
#include <map>
#include <stack>
#include <vector>
int main() {
    std::vector<int> seq = {10, 20};
    std::map<std::string, int> kv = {{"cpp", 20}};
    std::stack<int> st; st.push(99);
    std::cout << seq[0] << " | " << kv["cpp"] << " | " << st.top() << "\n";
    return 0;
}`,
            output: `10 | 20 | 99`
          },
          [
            ['选型口诀', '不知道选啥先选 `vector`，要查键值选 `map` / `unordered_map`', '90% 序列场景首选缓存最友好的 `vector`；需要按 Key 检索且有序用 `map`，只要极速查找用 `unordered_map`。']
          ],
          [
            { q: '下列容器属于**关联容器**的是？', opts: ['`vector`', '`list`', '`map` 与 `set`', '`deque`'], ans: 2, exp: '`map` 和 `set` 按键组织（红黑树），属于关联容器。' },
            { q: '`std::stack` 和 `std::queue` 属于哪类容器组件？', opts: ['顺序容器', '容器适配器', '关联容器', '迭代器'], ans: 1, exp: '它们默认封装 `deque`，屏蔽任意位置访问，只暴露栈/队列受限接口，称为容器适配器。' }
          ]
        ),
        T('t14-2-2', '14.2.2', '顺序容器之 array',
          'C++11 提供的定长栈数组 `std::array<T, N>`，零性能开销，全面替代危险的原生 C 数组！',
          [
            '大小 `N` 必须在 ==编译期确定==，直接分配在栈上；与原生数组不同，它 ==不会悄悄退化为指针==，支持 `.size()`、`=` 整体赋值、`==` 比较！',
            '`.at(i)` 提供 ==越界检查==（越界抛 `out_of_range` 异常），`[i]` 则零开销直接访问。'
          ],
          {
            title: 'stl_array.cpp（零开销安全定长数组 std::array）',
            code: String.raw`#include <array>
#include <iostream>
int main() {
    std::array<int, 4> a = {3, 1, 4, 2};
    std::array<int, 4> b = a; // 支持整体直接赋值拷贝！
    std::cout << "size=" << b.size() << ", at(2)=" << b.at(2) << "\n";
    return 0;
}`,
            output: `size=4, at(2)=4`
          },
          [
            ['对比原生数组', '`std::array<int, 5>` vs `int a[5]`', '两者运行期速度与内存布局==完全一致==，但 `std::array` 自带 `.size()`、支持 `=` 拷贝、支持范围 `for` 且传参不丢长度！']
          ],
          [
            { q: '相比传统 `int a[5]`，`std::array<int, 5>` 的显著优势不包括？', opts: ['支持 `.size()` 直接获取长度', '支持两个同类 `array` 直接用 `=` 赋值', '运行期可以动态 `push_back` 扩容', '`.at(i)` 支持越界检查'], ans: 2, exp: '`std::array` 长度编译期固定，不可动态增删；需要变长请用 `vector`。' },
            { q: '`std::array<int, 3>` 的数据通常存储在哪个内存区？', opts: ['与局部对象相同（通常栈区）', '一定在堆区', '硬盘文件', '只读区'], ans: 0, exp: '`std::array` 内部就是一个原生固定数组成员，无堆分配。' }
          ]
        ),
        T('t14-2-3', '14.2.3', '顺序容器之 vector',
          '动态变长连续堆数组，支持 $O(1)$ 随机访问和均摊 $O(1)$ 尾部追加，是日常首选容器！',
          [
            '常用操作：`push_back` / `emplace_back`（尾插）、`pop_back`（尾删）、`size()`（当前元素数）、==`capacity()`==（当前已申请容量）、`empty()`、`clear()`。',
            '==倍增扩容机制==：`size == capacity` 时向堆申请 1.5~2 倍新连续内存、搬迁元素并释放旧块，此时 ==旧迭代器与引用全部失效==！'
          ],
          {
            title: 'stl_vector.cpp（reserve 预留容量与安全边遍历边删除）',
            code: String.raw`#include <iostream>
#include <vector>
int main() {
    std::vector<int> v;
    v.reserve(10); // 提前预留容量，避免反复扩容搬迁
    for (int i = 1; i <= 5; ++i) v.push_back(i);
    // 安全删除偶数：必须接住 erase 返回的新有效迭代器！
    for (auto it = v.begin(); it != v.end(); ) {
        if (*it % 2 == 0) it = v.erase(it);
        else ++it;
    }
    for (int x : v) std::cout << x << " ";
    std::cout << "| cap=" << v.capacity() << "\n";
    return 0;
}`,
            output: `1 3 5 | cap=10`
          },
          [
            ['必考辨析', '`reserve(n)` vs `resize(n)`', '==`reserve(n)` 只预留 `capacity` 空间，不改变 `size`（不构造元素）==；==`resize(n)` 直接改变 `size` 并填充构造 `n` 个元素==！']
          ],
          [
            { q: '调用 `std::vector<int> v; v.reserve(20);` 之后，`v.size()` 等于？', opts: ['`20`', '`0`', '`40`', '不确定'], ans: 1, exp: '`reserve` 只提前分配容量内存，尚未插入任何有效元素，故 `size()` 为 `0`。' },
            { q: '在遍历 `vector` 的循环中删除当前迭代器 `it` 指向的元素，正确写法是？', opts: ['`v.erase(it); ++it;`', '`it = v.erase(it);`', '`delete it;`', '`v.pop_back();`'], ans: 1, exp: '`erase(it)` 会使原 `it` 失效，必须用它返回的下一元素有效迭代器更新 `it`。' }
          ]
        ),
        T('t14-2-4', '14.2.4', '顺序容器之 list',
          '底层为双向链表，在任意已知位置 $O(1)$ 插入删除且不搬迁元素，但不支持 `[i]` 下标随机访问！',
          [
            '支持双端操作：`push_front`/`pop_front`/`push_back`/`pop_back`，插入和删除节点 ==不会让指向其他节点的迭代器失效==。',
            '因为不支持随机访问迭代器，排序不能调用 `std::sort`，必须调用 ==`lst.sort()` 成员函数==！'
          ],
          {
            title: 'stl_list.cpp（双向链表头尾插删与自带 sort）',
            code: String.raw`#include <iostream>
#include <list>
int main() {
    std::list<int> lst = {30, 10};
    lst.push_front(20);
    lst.push_back(40);
    lst.sort(); // list 必须调自带成员 sort()！
    for (int x : lst) std::cout << x << " ";
    std::cout << "\n";
    return 0;
}`,
            output: `10 20 30 40 `
          },
          [
            ['重要区分', '`vector` vs `list` 怎么选？', '频繁随机按索引访问和遍历选 ==`vector`==（连续内存命中 CPU 缓存极快）；极频繁在中间插删且要求元素地址永不改变选 ==`list`==。']
          ],
          [
            { q: '以下操作中 `std::list<int> lst;` **不支持**的是？', opts: ['`lst.push_front(1);`', '`lst.sort();`', '`lst[2]` 随机下标访问', '`for (int x : lst)`'], ans: 2, exp: '链表节点内存不连续，无法 $O(1)$ 计算下标偏移，不提供 `operator[]`。' },
            { q: '为什么不能把 `std::list` 的迭代器直接传给 `std::sort`？', opts: ['`list` 不能存整数', '`std::sort` 需要随机访问迭代器，而 `list` 只提供双向迭代器', '`list` 永远有序', '需要头文件 `<list>`'], ans: 1, exp: '请改用 `lst.sort()` 成员函数排序。' }
          ]
        ),
        T('t14-2-5', '14.2.5', '其他顺序容器',
          '了解双端队列 `deque`、单向链表 `forward_list` 以及基于它们构建的 `stack`/`queue`/`priority_queue`。',
          [
            '==`std::deque`==（双端队列）：支持头尾 ==均摊 $O(1)$ 增删== + $O(1)$ 随机下标访问（底层为分段连续块），是 `stack` 和 `queue` 的默认底层容器。',
            '==`std::forward_list`==：极省内存的单向链表（每个节点只存 1 个 `next` 指针），仅支持前向遍历。',
            '==`std::priority_queue`==：底层二叉堆，默认 ==大顶堆==，每次 `top()` $O(1)$ 弹出最大值，`push`/`pop` 为 $O(\\log n)$。'
          ],
          {
            title: 'stl_other_seq.cpp（deque 与 priority_queue 优先队列）',
            code: String.raw`#include <deque>
#include <iostream>
#include <queue>
int main() {
    std::deque<int> dq = {2, 3};
    dq.push_front(1); dq.push_back(4);
    std::priority_queue<int> pq;
    for (int x : dq) pq.push(x);
    std::cout << "deque[0]=" << dq[0] << ", 优先队列最大元素=" << pq.top() << "\n";
    return 0;
}`,
            output: `deque[0]=1, 优先队列最大元素=4`
          },
          [
            ['小顶堆写法', '把 `priority_queue` 改成小顶堆（最小元素在堆顶）', '写全三个模板参数：==`std::priority_queue<int, std::vector<int>, std::greater<int>> minHeap;`==！']
          ],
          [
            { q: '同时支持头部 $O(1)$ 插入、尾部 $O(1)$ 插入和 `dq[i]` 随机访问的顺序容器是？', opts: ['`vector`', '`list`', '`deque`', '`forward_list`'], ans: 2, exp: '`deque` 通过中控分段连续内存兼顾了双端 $O(1)$ 与下标访问。' },
            { q: '`std::priority_queue<int>` 默认把哪种元素放在堆顶 `top()`？', opts: ['最先插入的元素', '最后插入的元素', '当前最大的元素', '当前最小的元素'], ans: 2, exp: '默认比较器为 `std::less<int>`，构成大顶堆。' }
          ]
        ),
        T('t14-2-6', '14.2.6', '关联容器之 map 和 multimap',
          '按「键-值对（Key-Value）」存储的有序红黑树容器，查找、插入、删除稳定 $O(\\log n)$！',
          [
            '==`std::map<K, V>`==：每个键 Key ==唯一==，自动按 Key 升序排列；支持 `m[key]`、`m.insert()`、`m.find(key)`、`m.count(key)`。',
            '==`std::multimap<K, V>`==：允许 ==同一个键对应多个值==（因此 **不提供 `operator[]`**！）。'
          ],
          {
            title: 'stl_map.cpp（词频统计与安全 find 查询）',
            code: String.raw`#include <iostream>
#include <map>
#include <string>
int main() {
    std::map<std::string, int> score;
    score["Alice"] = 95;
    score["Bob"] = 88;
    // 查询优先用 find()，避免 [] 在 key 不存在时偷偷插入一条默认记录！
    if (auto it = score.find("Bob"); it != score.end()) {
        std::cout << "找到 " << it->first << " => " << it->second << "\n";
    }
    for (const auto& [k, v] : score) std::cout << k << ":" << v << " ";
    std::cout << "\n";
    return 0;
}`,
            output: `找到 Bob => 88
Alice:95 Bob:88 `
          },
          [
            ['极易踩坑', '`map[key]` 查询 vs `map.find(key)`', '对不存在的键读取 `if (m["Tom"] == 0)` 会导致 ==`map` 偷偷新建一条 `{"Tom", 0}` 插入进去==！只读查询务必用 ==`m.find(key) != m.end()`==（C++20 可用 `m.contains(key)`）。']
          ],
          [
            { q: '空 `std::map<string, int> m;` 执行 `if (m["x"] == 1) {}` 后，`m.size()` 变为？', opts: ['`0`', '`1`（`[]` 自动插入了 `{"x", 0}`）', '抛出异常', '编译报错'], ans: 1, exp: '`map::operator[]` 找不到键时会默认构造并插入该键。' },
            { q: '`std::map` 与 `std::multimap` 的主要区别是？', opts: ['前者无序后者有序', '`map` 键必须唯一，而 `multimap` 允许重复键且无 `[]`', '`multimap` 更快', '没有区别'], ans: 1, exp: '`multimap` 允许一词多义（一键多值），所以无法用 `m[k]` 定位唯一值。' }
          ]
        ),
        T('t14-2-7', '14.2.7', '关联容器之 set',
          '只存键的有序集合（底层红黑树），天然兼具 ==自动去重 + 自动升序排序== 两大神效！',
          [
            '插入重复元素会被自动忽略；常用操作：`s.insert(x)`、`s.erase(x)`、`s.count(x)`（返回 0 或 1）、`s.lower_bound(x)`。',
            '需要允许重复且自动有序时用 `std::multiset`；不需要有序只需极速判重用 `std::unordered_set`。'
          ],
          {
            title: 'stl_set.cpp（一行去重并自动升序排列）',
            code: String.raw`#include <iostream>
#include <set>
int main() {
    std::set<int> s = {5, 1, 3, 5, 2, 1}; // 自动去重并按红黑树中序升序
    s.insert(4);
    for (int x : s) std::cout << x << " ";
    std::cout << "\n是否含 3? " << s.count(3) << "\n";
    return 0;
}`,
            output: `1 2 3 4 5 
是否含 3? 1`
          },
          [
            ['只读规则', '不能通过 `set` 的迭代器直接修改元素值', '因为 `set` 靠元素大小维持红黑树结构，强行 `*it = 99` 会破坏树序；修改必须先 `erase` 旧值再 `insert` 新值！']
          ],
          [
            { q: '将 `{4, 2, 4, 1, 2}` 依次插入 `std::set<int> s;` 后遍历输出顺序是？', opts: ['`4 2 4 1 2`', '`1 2 4`', '`4 2 1`', '`1 2 2 4 4`'], ans: 1, exp: '`std::set` 自动去重且默认按升序排列。' },
            { q: '`std::set` 底层通常采用的数据结构及查找时间复杂度是？', opts: ['数组，$O(n)$', '红黑树，$O(\\log n)$', '栈，$O(1)$', '单链表，$O(n)$'], ans: 1, exp: '`set` 底层为自平衡红黑树，增删查均稳定在 $O(\\log n)$。' }
          ]
        )
      ]),

      S('s14-3', '14.3', '迭代器', [
        T('t14-3-1', '14.3.1', '迭代器简介',
          '行为酷似指针的泛型对象，用统一的 `*it`、`++it`、`!=` 语法遍历一切 STL 容器。',
          [
            '四大入口：`begin()/end()`（正向读写）、`cbegin()/cend()`（只读 `const` 迭代器）、`rbegin()/rend()`（反向倒序遍历，==仍用 `++rit` 推进==！）。'
          ],
          {
            title: 'iter_intro.cpp（正向与反向迭代器遍历）',
            code: String.raw`#include <iostream>
#include <vector>
int main() {
    std::vector<int> v = {10, 20, 30};
    std::cout << "倒序输出: ";
    for (auto rit = v.rbegin(); rit != v.rend(); ++rit) {
        std::cout << *rit << " ";
    }
    std::cout << "\n";
    return 0;
}`,
            output: `倒序输出: 30 20 10 `
          },
          [
            ['习惯规范', '迭代器循环条件统一用 `!=` 而非 `<`', '`list`、`map`、`set` 的迭代器都不支持 `<` 比较！统一写 ==`it != c.end()`== 适用于所有容器。']
          ],
          [
            { q: '使用反向迭代器 `rit = v.rbegin()` 倒序遍历容器时，向下一项移动应写？', opts: ['`--rit`', '`++rit`', '`rit -= 1`', '`*rit++`'], ans: 1, exp: '反向迭代器重载了 `++`，执行 `++rit` 会自动向容器头部方向前移一格。' },
            { q: '通用遍历所有 STL 容器的标准结束条件应写为？', opts: ['`it < c.end()`', '`it != c.end()`', '`it <= c.end()`', '`it != nullptr`'], ans: 1, exp: '只有随机访问迭代器才支持 `<`，而所有迭代器都支持 `!=`。' }
          ]
        ),
        T('t14-3-2', '14.3.2', '迭代器的分类',
          '按能力由弱到强分为五大类：输入、输出、前向、双向、随机访问迭代器，决定能配哪些算法！',
          [
            {
              table: {
                headers: ['迭代器类别', '核心支持操作', '代表容器'],
                rows: [
                  ['输入 / 输出', '单遍单向 `++it` 读或写', '流迭代器'],
                  ['前向 (Forward)', '多遍单向 `++it`', '`forward_list`, `unordered_map`'],
                  ['双向 (Bidirectional)', '支持 `++it` 与 `--it`', '==`list`, `map`, `set`=='],
                  ['随机访问 (Random Access)', '支持 `it + n`, `it1 - it2`, `it[n]`, `<`', '==`vector`, `array`, `deque`, `string`==']
                ]
              }
            }
          ],
          {
            title: 'iter_cat.cpp（std::advance 通用移动不同类别迭代器）',
            code: String.raw`#include <iostream>
#include <iterator>
#include <list>
int main() {
    std::list<int> lst = {10, 20, 30, 40};
    auto it = lst.begin();
    std::advance(it, 2); // list 不能写 it + 2，须用 std::advance！
    std::cout << "第 3 个元素 = " << *it << "\n";
    return 0;
}`,
            output: `第 3 个元素 = 30`
          },
          [
            ['特殊工具', '`std::advance(it, n)` 与 `std::distance(it1, it2)`', '对 `vector` 它们是 $O(1)$ 算术跳跃，对 `list`/`set` 自动退化成逐步 `++`，一套代码通吃所有迭代器！']
          ],
          [
            { q: '下列容器提供的迭代器属于**随机访问迭代器**的是？', opts: ['`std::list`', '`std::set`', '`std::vector` 与 `std::deque`', '`std::map`'], ans: 2, exp: '`vector`、`array`、`deque` 和 `string` 提供随机访问迭代器。' },
            { q: '想把 `std::set<int>::iterator it` 向前移动 3 步，正确写法是？', opts: ['`it = it + 3;`', '`std::advance(it, 3);`', '`it[3]`', '`it += 3;`'], ans: 1, exp: '`set` 是双向迭代器，不支持 `+ 3`，应使用 `std::advance`。' }
          ]
        ),
        T('t14-3-3', '14.3.3', '迭代器的使用',
          '警惕容器增删操作引发的“迭代器失效”问题，掌握不同容器的失效规律。',
          [
            '==`vector`==：触发扩容时 ==全部迭代器失效==；中间 `insert`/`erase` 使操作点 ==及其之后的迭代器失效==。',
            '==`list` / `map` / `set`==：插入元素 ==永不使旧迭代器失效==；删除元素 ==仅使指向被删节点的那一个迭代器失效==！'
          ],
          {
            title: 'iter_safe.cpp（map 边遍历边安全删除指定元素）',
            code: String.raw`#include <iostream>
#include <map>
int main() {
    std::map<int, int> m = {{1, 10}, {2, 20}, {3, 30}};
    for (auto it = m.begin(); it != m.end(); ) {
        if (it->second == 20) it = m.erase(it); // C++11 起 erase 返回下一有效位置
        else ++it;
    }
    for (const auto& [k, v] : m) std::cout << k << ":" << v << " ";
    std::cout << "\n";
    return 0;
}`,
            output: `1:10 3:30 `
          },
          [
            ['通用救命法则', '删除元素一律写 `it = c.erase(it);`', '无论 `vector`、`list` 还是 `map`/`set`，C++11 起 `erase(it)` 均返回被删元素的下一个有效迭代器，记住这一句永不踩坑！']
          ],
          [
            { q: '向 `std::map` 中插入一个新键值对后，此前已保存的指向其他节点的迭代器会？', opts: ['全部失效', '依然完全有效', '变成空指针', '指向新节点'], ans: 1, exp: '红黑树节点地址稳定，插入新节点不搬迁旧节点，故旧迭代器不失效。' },
            { q: '`std::vector` 在执行 `push_back` 触发扩容后，原保存的 `begin()` 迭代器会？', opts: ['自动更新指向新内存', '立刻失效（变成悬空迭代器）', '仅尾迭代器失效', '完全不受影响'], ans: 1, exp: '扩容会分配全新堆数组并释放旧数组，所有旧迭代器/指针/引用全部失效。' }
          ]
        )
      ]),

      S('s14-4', '14.4', 'STL 算法', [
        T('t14-4-1', '14.4.1', 'STL 算法简介',
          '位于 `<algorithm>` 与 `<numeric>` 中的上百个泛型函数，只接收迭代器区间与可选谓词（Lambda）。',
          [
            '设计铁律：==STL 泛型算法从不直接改变容器的物理大小==（只读写、重排或移动元素，物理删除须配合容器成员 `erase`）。',
            '配合 ==Lambda 表达式 `[](const T& a, const T& b){ ... }`== 可极其灵活地定制排序和查找条件！'
          ],
          {
            title: 'algo_intro.cpp（Lambda 降序排序与 count_if 统计）',
            code: String.raw`#include <algorithm>
#include <iostream>
#include <vector>
int main() {
    std::vector<int> v = {3, 7, 2, 9, 4};
    std::sort(v.begin(), v.end(), [](int a, int b) { return a > b; }); // 降序
    int big = std::count_if(v.begin(), v.end(), [](int x) { return x >= 5; });
    std::cout << "最大值=" << v[0] << ", >=5 的个数=" << big << "\n";
    return 0;
}`,
            output: `最大值=9, >=5 的个数=2`
          },
          [
            ['比较器坑', '自定义 `sort` 比较器绝不能写 `<=` 或 `>=`', '比较器必须满足严格弱序（相等时必须返回 `false`），写 `<=` 会导致 `std::sort` 越界崩溃！']
          ],
          [
            { q: '使用 `std::sort`、`std::find`、`std::reverse` 必须包含的头文件是？', opts: ['`<vector>`', '`<algorithm>`', '`<iostream>`', '`<iterator>`'], ans: 1, exp: '通用非数值算法全部位于 `<algorithm>` 头文件中。' },
            { q: '自定义降序排序比较器 `cmp(int a, int b)` 的正确返回值应为？', opts: ['`a >= b`', '`a > b`', '`a == b`', '`a - b`'], ans: 1, exp: '必须用严格大于 `>`，确保 `cmp(x, x)` 为 `false`。' }
          ]
        ),
        T('t14-4-2', '14.4.2', 'STL 算法的分类',
          '按是否修改元素分为四大常用类别：非修改查询、修改变换、排序二分、数值归约。',
          [
            '① ==查询类==：`find`、`count`、`count_if`、`max_element`、`min_element`。',
            '② ==修改类==：`copy`、`fill`、`replace`、`reverse`、`unique`（需先排序再配 `erase` 去重！）。',
            '③ ==排序与二分==：`sort`（$O(n\\log n)$ 内省排序）、==`lower_bound`==（有序区间找第一个 `>= val`）、`upper_bound`（找第一个 `> val`）。',
            '④ ==数值类（`<numeric>`）==：`accumulate(b, e, 0LL)`（注意大数求和初值写 `0LL` 防溢出！）。'
          ],
          {
            title: 'algo_cats.cpp（排序去重 + 二分定位 + 求和三连招）',
            code: String.raw`#include <algorithm>
#include <iostream>
#include <numeric>
#include <vector>
int main() {
    std::vector<int> v = {5, 1, 3, 5, 2, 1};
    std::sort(v.begin(), v.end());
    v.erase(std::unique(v.begin(), v.end()), v.end()); // 经典排序去重！
    auto it = std::lower_bound(v.begin(), v.end(), 3);
    long long sum = std::accumulate(v.begin(), v.end(), 0LL);
    std::cout << "去重后 >=3 首下标=" << (it - v.begin()) << ", 总和=" << sum << "\n";
    return 0;
}`,
            output: `去重后 >=3 首下标=2, 总和=11`
          },
          [
            ['极易用错', '`std::unique` 只能去除**相邻**重复元素！', '对 `{1, 2, 1}` 直接调 `unique` 去不掉后面的 `1`！务必牢记三步曲：==`sort` → `unique` → `erase`==。']
          ],
          [
            { q: '在已升序排列的 `vector` 中，查找第一个**大于等于** `x` 的元素位置，应调用？', opts: ['`std::find`', '`std::lower_bound`', '`std::upper_bound`', '`std::unique`'], ans: 1, exp: '`lower_bound` 在有序区间做 $O(\\log n)$ 二分，返回首个 `>= x` 的迭代器。' },
            { q: '`std::accumulate` 所在的头文件是？', opts: ['`<algorithm>`', '`<numeric>`', '`<cmath>`', '`<vector>`'], ans: 1, exp: '数值归约算法 `accumulate`、`iota` 定义在 `<numeric>` 中。' }
          ],
          [
            {
              tag: '结构体多关键字排序',
              title: 'struct_multi_sort.cpp（std::sort 按成绩降序、同分按姓名升序）',
              desc: '竞赛与期末最常见的结构体自定义比较器写法，Lambda 清晰直观。',
              code: String.raw`#include <algorithm>
#include <iostream>
#include <string>
#include <vector>
struct Student { std::string name; int score; };

int main() {
    std::vector<Student> cls = {{"Bob", 88}, {"Alice", 95}, {"Carol", 88}};
    std::sort(cls.begin(), cls.end(), [](const Student& a, const Student& b) {
        if (a.score != b.score) return a.score > b.score; // 主键：成绩降序
        return a.name < b.name;                           // 次键：姓名升序
    });
    for (const auto& s : cls) std::cout << s.name << "(" << s.score << ") ";
    std::cout << "\n";
    return 0;
}`,
              output: `Alice(95) Bob(88) Carol(88) `
            }
          ]
        ),
        T('t14-4-3', '14.4.3', '算法总结',
          '记住经典惯用法 Erase-Remove 与算法选型原则，用现成标准算法替代易错手写循环。',
          [
            '==Erase-Remove 惯用法==：从 `vector` 中删掉所有等于 `x` 的元素需写 ==`v.erase(std::remove(v.begin(), v.end(), x), v.end());`==（C++20 直接一步 `std::erase(v, x);`！）。',
            '算法调用原则：==容器自带同名成员函数时，优先调容器成员函数==（如 `set::find` 是 $O(\\log n)$，而通用 `std::find` 是线性 $O(n)$！）。'
          ],
          {
            title: 'algo_summary.cpp（Erase-Remove 删除所有指定值）',
            code: String.raw`#include <algorithm>
#include <iostream>
#include <vector>
int main() {
    std::vector<int> v = {1, 2, 3, 2, 4, 2};
    v.erase(std::remove(v.begin(), v.end(), 2), v.end());
    for (int x : v) std::cout << x << " ";
    std::cout << "\n";
    return 0;
}`,
            output: `1 3 4 `
          },
          [
            ['性能差距', '`s.find(x)` vs `std::find(s.begin(), s.end(), x)`', '对 `std::set` 或 `std::map`，成员 `s.find(x)` 走红黑树仅 ==$O(\\log n)$==；通用 `std::find` 傻傻从头扫一遍要 ==$O(n)$==！']
          ],
          [
            { q: '仅执行 `std::remove(v.begin(), v.end(), 2);` 而不调用 `v.erase(...)`，`v.size()` 会？', opts: ['变小', '保持不变（尾部留有未删除的残留值）', '变为 0', '编译报错'], ans: 1, exp: '`std::remove` 只把保留元素前移并返回新逻辑尾端，必须配 `v.erase` 才真正缩短容器。' },
            { q: '在 100 万个元素的 `std::set<int> s` 中查找某个数，最快的是？', opts: ['`std::find(s.begin(), s.end(), x)`', '`s.find(x)`', '手写 `for` 遍历', '先拷贝进 `vector` 再找'], ans: 1, exp: '成员 `s.find(x)` 利用红黑树二分仅需约 20 次比较。' }
          ]
        )
      ])
    ]
  });

  // ==================== 第15章 人工智能基础 ====================
  registerChapter({
    id: 'ch15',
    title: '第15章 人工智能基础',
    desc: '生物神经元到感知器、多层感知器（MLP）、前向传播、损失函数、梯度下降与反向传播。',
    sections: [
      S('s15-1', '15.1', '从生物神经元到感知器', [
        T('t15-1-1', '15.1.1', '生物神经元',
          '人工神经网络的灵感源泉：大脑神经元通过树突接收多路电信号，汇总超过阈值后经轴突向下一级发放冲动。',
          [
            '四大对应结构：==树突==（多路输入 $x_i$）、==突触连接强度==（权重 $w_i$）、==细胞体==（加权求和与阈值判断）、==轴突==（输出结果 $y$）。',
            '学习本质：大脑通过不断微调突触连接强度（即更新权重 $w$）来记住规律和模式。'
          ],
          {
            title: 'neuron_model.cpp（模拟单个神经元的加权求和与阈值触发）',
            code: String.raw`#include <iostream>
int main() {
    double x[2] = {0.8, 0.5}, w[2] = {0.6, 0.9}, threshold = 0.7;
    double net = x[0] * w[0] + x[1] * w[1]; // 加权汇总刺激
    int fire = (net >= threshold) ? 1 : 0;  // 超阈值即发放信号
    std::cout << "汇总刺激=" << net << ", 是否激活=" << fire << "\n";
    return 0;
}`,
            output: `汇总刺激=0.93, 是否激活=1`
          },
          [
            ['映射对照', '生物神经元 → 数学模型', '突触强弱 → 权重 $w_i$；激发阈值 → 偏置 $-b$；全或无电脉冲 → 激活函数 $f(z)$！']
          ],
          [
            { q: '生物神经元中负责接收来自其他神经元输入信号的结构是？', opts: ['轴突', '树突', '细胞核', '髓鞘'], ans: 1, exp: '树突负责接收多路输入信号，细胞体整合，轴突输出信号。' },
            { q: '人工神经网络中的“权重 $w$”模拟的是生物神经元的什么特性？', opts: ['细胞大小', '突触连接的强弱程度', '神经元数量', '运行频率'], ans: 1, exp: '突触对信号的放大/抑制强度在数学上抽象为连接权重 $w$。' }
          ]
        ),
        T('t15-1-2', '15.1.2', '感知器',
          '最早的数学神经元模型（Perceptron）：对输入做线性加权加偏置，再经阶跃激活函数输出 0 或 1。',
          [
            '核心公式：==$z = \\sum w_i x_i + b$==，经激活函数 $y = f(z)$ 输出分类结果。',
            '局限性：单层感知器本质是一条直线/超平面，==只能解决线性可分问题==（如 AND、OR），==无法解决非线性异或（XOR）问题==！'
          ],
          {
            title: 'perceptron_and.cpp（用单层感知器实现逻辑与门 AND）',
            code: String.raw`#include <iostream>
int perceptronAND(int x1, int x2) {
    double z = 0.5 * x1 + 0.5 * x2 - 0.7; // 权重 w1=0.5, w2=0.5, 偏置 b=-0.7
    return (z >= 0.0) ? 1 : 0;
}
int main() {
    for (int a = 0; a <= 1; ++a)
        for (int b = 0; b <= 1; ++b)
            std::cout << a << " AND " << b << " = " << perceptronAND(a, b) << "\n";
    return 0;
}`,
            output: `0 AND 0 = 0
0 AND 1 = 0
1 AND 0 = 0
1 AND 1 = 1`
          },
          [
            ['经典局限', '单层感知器为何解不了异或（XOR）？', '平面上 (0,0)/(1,1) 为 0，(0,1)/(1,0) 为 1，==找不到任何一条直线==能把它们分开，必须引入带非线性激活的隐藏层！']
          ],
          [
            { q: '单层感知器无法解决以下哪个基础逻辑问题？', opts: ['逻辑与（AND）', '逻辑或（OR）', '逻辑非（NOT）', '异或（XOR）'], ans: 3, exp: 'XOR 不是线性可分问题，需要至少包含一个隐藏层的多层感知器才能解决。' },
            { q: '感知器线性组合 $z = w_1 x_1 + w_2 x_2 + b$ 中，$b$ 称为？', opts: ['学习率', '偏置（Bias）', '损失值', '梯度'], ans: 1, exp: '$b$ 是偏置项，用于平移分类超平面的位置。' }
          ]
        ),
        T('t15-1-3', '15.1.3', '多层感知器',
          '在输入层与输出层之间加入一层或多层隐藏层，并引入非线性激活函数（如 ReLU、Sigmoid）拟合任意复杂函数！',
          [
            '三层结构：==输入层 → 隐藏层（1 层或多层）→ 输出层==，相邻层全连接。',
            '为什么必须加 ==非线性激活函数==（如 ==`ReLU(x) = max(0, x)`==、`Sigmoid`）？因为没有非线性激活时，无论堆叠多少层线性矩阵相乘，数学上都仍退化为单层线性模型！'
          ],
          {
            title: 'mlp_activation.cpp（常用非线性激活函数 ReLU 与 Sigmoid）',
            code: String.raw`#include <algorithm>
#include <cmath>
#include <iostream>
double relu(double x)    { return std::max(0.0, x); }
double sigmoid(double x) { return 1.0 / (1.0 + std::exp(-x)); }

int main() {
    std::cout << "ReLU(-2)=" << relu(-2) << ", ReLU(3)=" << relu(3)
              << ", Sigmoid(0)=" << sigmoid(0) << "\n";
    return 0;
}`,
            output: `ReLU(-2)=0, ReLU(3)=3, Sigmoid(0)=0.5`
          },
          [
            ['激活对比', 'ReLU vs Sigmoid', '==Sigmoid== 把输出压到 `(0, 1)` 适合二分类概率，但深层易梯度消失；==ReLU== 计算极快且缓解梯度消失，是现代深度网络隐藏层默认首选！']
          ],
          [
            { q: '多层感知器（MLP）中如果去掉所有非线性激活函数，多层堆叠的表达能力会？', opts: ['大幅增强', '退化等价于单层线性变换', '自动解决 XOR', '无法计算矩阵乘法'], ans: 1, exp: '多个线性变换复合仍然是线性变换，必须依靠非线性激活获得拟合复杂曲线的能力。' },
            { q: '现代深度神经网络隐藏层最常用的简单高效激活函数是？', opts: ['阶跃函数', 'ReLU (`max(0, x)`)', '余弦函数', '常函数'], ans: 1, exp: 'ReLU 兼顾非线性、计算简单与缓解梯度消失优势。' }
          ]
        )
      ]),

      S('s15-2', '15.2', '模型训练算法', [
        T('t15-2-1', '15.2.1', '模型训练的过程',
          '神经网络通过“前向预测 → 算损失误差 → 反向求梯度 → 更新权重”的闭环迭代逐步变聪明！',
          [
            '完整一轮（Epoch）训练四步循环：==① 前向传播得预测值 → ② 用损失函数衡量误差 → ③ 反向传播计算各权重梯度 → ④ 梯度下降更新权重==。',
            '数据集常划分为 ==训练集==（学参数）、==验证集==（调超参防过拟合）与 ==测试集==（客观评估泛化能力）。'
          ],
          {
            title: 'train_loop.cpp（最简线性模型 y = w*x 完整训练闭环）',
            code: String.raw`#include <iostream>
int main() {
    double w = 0.0, lr = 0.1; // 目标规律 y = 2 * x
    for (int epoch = 1; epoch <= 5; ++epoch) {
        double x = 2.0, y_true = 4.0;
        double y_pred = w * x;              // 1. 前向传播
        double grad = 2 * (y_pred - y_true) * x; // 3. 求损失对 w 梯度
        w -= lr * grad;                     // 4. 梯度下降更新
        std::cout << "Epoch " << epoch << ": w=" << w << "\n";
    }
    return 0;
}`,
            output: `Epoch 1: w=1.6
Epoch 2: w=1.92
Epoch 3: w=1.984
Epoch 4: w=1.9968
Epoch 5: w=1.99936`
          },
          [
            ['重要概念', '欠拟合 vs 过拟合', '==欠拟合==是训练集上都学不好；==过拟合==是把训练集死记硬背得满分，但在没见过的新测试集上表现极差！']
          ],
          [
            { q: '神经网络单步训练的标准先后顺序是？', opts: ['梯度下降 -> 前向传播 -> 算损失', '前向传播 -> 计算损失 -> 反向传播求梯度 -> 更新权重', '反向传播 -> 前向传播 -> 清零权重', '随机猜测权重'], ans: 1, exp: '先算预测和误差，再沿计算图反向传播梯度并更新参数。' },
            { q: '模型在训练集准确率 99.9% 但在测试集仅 55%，这种现象称为？', opts: ['欠拟合', '过拟合', '梯度爆炸', '数据溢出'], ans: 1, exp: '过拟合指模型过度拟合训练噪声而丧失对新样本的泛化能力。' }
          ]
        ),
        T('t15-2-2', '15.2.2', '前向传播',
          '数据从输入层出发，逐层做矩阵乘加与非线性激活，一路向前算出最终预测输出的过程。',
          [
            '每一层核心运算：==$z^{(l)} = W^{(l)} a^{(l-1)} + b^{(l)}$==，==$a^{(l)} = f(z^{(l)})$==。',
            '在 C++ 底层，前向传播的核心计算密集点正是 ==大规模稠密矩阵乘法（GEMM）==！'
          ],
          {
            title: 'forward_pass.cpp（一层全连接前向传播向量计算）',
            code: String.raw`#include <algorithm>
#include <iostream>
int main() {
    double x[2] = {1.0, 2.0};
    double W[2][2] = {{0.5, -0.5}, {1.0, 0.5}};
    double b[2] = {0.1, -0.2};
    for (int o = 0; o < 2; ++o) {
        double z = W[o][0] * x[0] + W[o][1] * x[1] + b[o];
        std::cout << "神经元 " << o << " ReLU 输出 = " << std::max(0.0, z) << "\n";
    }
    return 0;
}`,
            output: `神经元 0 ReLU 输出 = 0
神经元 1 ReLU 输出 = 1.8`
          },
          [
            ['推理阶段', '模型上线推理（Inference）只需前向传播', '训练好固化权重后，部署预测时==不再执行反向传播和权重更新==，只需极速前向计算。']
          ],
          [
            { q: '前向传播中数据流动的方向是？', opts: ['输出层 -> 输入层', '输入层 -> 隐藏层 -> 输出层', '随机跳跃', '仅在隐藏层循环'], ans: 1, exp: '输入特征自左向右逐层变换，最终在输出层产生预测结果。' },
            { q: '神经网络前向传播中占比最大的核心数学运算通常是？', opts: ['字符串拼接', '矩阵乘法与向量加偏置', '文件读写', '链表反转'], ans: 1, exp: '全连接与卷积底层高度归约为矩阵乘加（GEMM）。' }
          ]
        ),
        T('t15-2-3', '15.2.3', '损失函数',
          '定量衡量“模型预测值”与“真实标签”之间差距大小的标量函数，训练目标即最小化损失。',
          [
            '==均方误差（MSE）==：$L = \\frac{1}{n} \\sum (\\hat{y}_i - y_i)^2$，常用于 ==回归任务==（如预测房价、温度）。',
            '==交叉熵损失（Cross-Entropy）==：常用于 ==分类任务==（如识别猫狗、手写数字），对置信度高却判错的样本施加重罚！'
          ],
          {
            title: 'mse_loss.cpp（计算回归预测的均方误差 MSE）',
            code: String.raw`#include <iostream>
int main() {
    double pred[3] = {2.5, 0.0, 2.0};
    double truth[3] = {3.0, -0.5, 2.0};
    double sumSq = 0.0;
    for (int i = 0; i < 3; ++i) {
        double diff = pred[i] - truth[i];
        sumSq += diff * diff;
    }
    std::cout << "MSE Loss = " << sumSq / 3.0 << "\n";
    return 0;
}`,
            output: `MSE Loss = 0.166667`
          },
          [
            ['场景选型', '回归用 MSE vs 分类用交叉熵', '输出连续实数选 ==MSE==；输出类别概率分布选 ==交叉熵（Cross-Entropy）==，梯度性质更好、收敛更快。']
          ],
          [
            { q: '连续数值回归预测任务最经典的损失函数是？', opts: ['均方误差（MSE）', '哈希函数', '冒泡函数', '阶乘函数'], ans: 0, exp: 'MSE 衡量预测实数值与真实值的平均平方偏差，平滑可导。' },
            { q: '模型训练优化的直接数学目标是让损失函数值尽可能？', opts: ['趋近无穷大', '最小化（趋近 0）', '等于学习率', '保持不变'], ans: 1, exp: '损失越小代表预测结果越逼近真实标签。' }
          ]
        ),
        T('t15-2-4', '15.2.4', '梯度下降算法更新权重',
          '顺着损失函数梯度的反方向（下坡最陡的方向）一步步微调权重，寻找损失最低点！',
          [
            '核心更新公式：==$w \\leftarrow w - \\eta \\cdot \\frac{\\partial L}{\\partial w}$==（其中 $\\eta$ 为 ==学习率 Learning Rate==）。',
            '学习率 $\\eta$ 权衡：==太大==容易来回震荡甚至发散不收敛；==太小==收敛极慢耗时过长！'
          ],
          {
            title: 'grad_descent.cpp（用梯度下降求 f(x) = (x - 3)² 的极小值点）',
            code: String.raw`#include <iostream>
int main() {
    double x = 10.0, lr = 0.2;
    for (int step = 1; step <= 6; ++step) {
        double grad = 2.0 * (x - 3.0); // f'(x) = 2(x - 3)
        x -= lr * grad;                // 沿负梯度方向迈步下山
        std::cout << "Step " << step << ": x = " << x << "\n";
    }
    return 0;
}`,
            output: `Step 1: x = 7.2
Step 2: x = 5.52
Step 3: x = 4.512
Step 4: x = 3.9072
Step 5: x = 3.54432
Step 6: x = 3.32659`
          },
          [
            ['三大变体', 'BGD / SGD / Mini-Batch', '实际深度学习几乎全用 ==小批量随机梯度下降（Mini-Batch SGD）== 及自适应优化器 ==Adam==，既稳定又能跑满 GPU 并行计算！']
          ],
          [
            { q: '梯度下降公式 $w = w - \\eta \\cdot g$ 中为什么要“减去”梯度而不是加上？', opts: ['梯度指向函数增长最快方向，负梯度才是下降最快的下坡方向', '防止数字变大', '方便除法', '历史习惯'], ans: 0, exp: '最小化损失需要往函数值减小的方向移动，即负梯度方向。' },
            { q: '若学习率 $\\eta$ 设置得过大，训练时最可能出现？', opts: ['瞬间精确收敛', '在谷底剧烈震荡甚至损失发散飙升', '内存清零', '权重完全不变'], ans: 1, exp: '步子迈太大容易直接跨过最低点甚至越跳越高导致发散。' }
          ]
        ),
        T('t15-2-5', '15.2.5', '误差反向传播学习',
          '利用微积分 ==链式求导法则（Chain Rule）==，将输出层的总误差逐层向前回传，高效算出网络中每一个权重的梯度！',
          [
            '数学本质：若 $L = L(y), y = f(z), z = wx + b$，则 ==$\\frac{\\partial L}{\\partial w} = \\frac{\\partial L}{\\partial y} \\cdot \\frac{\\partial y}{\\partial z} \\cdot \\frac{\\partial z}{\\partial w}$==。',
            '核心威力：只需一次前向 + 一次反向扫描，即可 ==复用中间导数==，一次性算出数百万乃至数十亿个参数的精确梯度！'
          ],
          {
            title: 'backprop_chain.cpp（两步复合函数链式法则反向传播求导）',
            code: String.raw`#include <iostream>
int main() {
    // 计算图: z = w * x + b, loss = (z - target)^2
    double x = 3.0, w = 2.0, b = 1.0, target = 10.0;
    double z = w * x + b;            // z = 7
    double dL_dz = 2.0 * (z - target); // 局部导数 = -6
    double dL_dw = dL_dz * x;          // 链式法则回传到 w: -6 * 3 = -18
    double dL_db = dL_dz * 1.0;        // 回传到 b: -6
    std::cout << "dL/dw=" << dL_dw << ", dL/db=" << dL_db << "\n";
    return 0;
}`,
            output: `dL/dw=-18, dL/db=-6`
          },
          [
            ['深层隐患', '梯度消失 vs 梯度爆炸', '网络极深时连乘多个小于 1 的导数会导致前层梯度趋近 0（==梯度消失==，参数学不动）；连乘大于 1 则急剧膨胀溢出（==梯度爆炸==），需靠 ReLU、残差连接与归一化缓解。']
          ],
          [
            { q: '误差反向传播算法（Backpropagation）的核心数学基础是？', opts: ['欧几里得算法', '微积分复合函数链式求导法则', '二进制补码', '归并排序'], ans: 1, exp: '反向传播本质是沿计算图从输出到输入系统化应用链式求导法则。' },
            { q: '反向传播计算梯度的流向是？', opts: ['输入层 -> 输出层', '输出层误差 -> 逐层回传至隐藏层和输入层权重', '仅作用于输入数据', '与前向完全相同'], ans: 1, exp: '由最终损失出发，按层逆序计算各层局部梯度。' }
          ]
        )
      ])
    ]
  });

  // ==================== 第16章 C++ 语言在深度学习中的应用 ====================
  registerChapter({
    id: 'ch16',
    title: '第16章 C++ 语言在深度学习中的应用',
    desc: 'C++ 工业与 AI 性能优势、GPU CUDA C++ 核函数与内存管线、TensorFlow/PyTorch 底层混合编程。',
    sections: [
      S('s16-1', '16.1', 'C++ 语言的优势', [
        T('t16-1-1', '16.1.1', '性能优势',
          'C++ 直接编译为本机 CPU 机器码，具备零开销抽象与 SIMD 向量化指令级加速能力。',
          [
            '==直接编译为原生机器码==，无解释器逐行翻译开销，也无虚拟机的 GC 停顿抖动。',
            '编译期模板展开、内联优化与内存连续布局（CPU 缓存高命中）使其长期稳居性能第一梯队。'
          ],
          {
            title: 'perf_cache.cpp（连续内存循环体现 C++ 零开销计算）',
            code: String.raw`#include <iostream>
#include <vector>
int main() {
    std::vector<double> a(1000, 1.5), b(1000, 2.0);
    double dot = 0.0;
    for (std::size_t i = 0; i < a.size(); ++i) dot += a[i] * b[i];
    std::cout << "向量点积 = " << dot << "\n";
    return 0;
}`,
            output: `向量点积 = 3000`
          },
          [
            ['核心理念', '零开销抽象（Zero-Overhead Abstraction）', '“你不用到的特性绝不为你付出代价；你用到的高级抽象，手写底层代码也未必更快！”']
          ],
          [
            { q: 'C++ 相比解释型语言具备极致运行性能的根本原因之一是？', opts: ['源码直接编译为高度优化的本机机器码', '代码行数更少', '不需要类型声明', '自动跳过循环'], ans: 0, exp: '原生机器码加编译期激进优化（内联、循环向量化）消除了运行期解释开销。' },
            { q: '连续存储数组在 C++ 中遍历极快，很大程度得益于？', opts: ['硬盘缓存', '极高的 CPU 缓存行（Cache）局部性命中率', '垃圾回收器', '解释器加速'], ans: 1, exp: '相邻元素紧挨在一起，一次缓存加载即可预取多个后续数据。' }
          ]
        ),
        T('t16-1-2', '16.1.2', '资源效率优势',
          '对内存布局与对象生存期拥有确定性精准掌控（RAII），无后台垃圾回收（GC）带来的额外内存膨胀。',
          [
            '通过 ==栈分配 + RAII 确定性析构==，对象一离开作用域立刻释放内存/显存句柄，==零 GC 停顿==，极适合低延迟与嵌入式边缘 AI 设备！'
          ],
          {
            title: 'raii_resource.cpp（RAII 确定性即时释放大缓冲）',
            code: String.raw`#include <iostream>
#include <vector>
int main() {
    {
        std::vector<float> tensor(1024, 0.0f);
        std::cout << "申请张量元素数 = " << tensor.size() << "\n";
    } // 离开此处毫秒级立即释放内存，无须等待 GC！
    std::cout << "作用域结束，资源已精确归还\n";
    return 0;
}`,
            output: `申请张量元素数 = 1024
作用域结束，资源已精确归还`
          },
          [
            ['边缘部署', '端侧与车载 AI 为何偏爱 C++？', '自动驾驶车载芯片、手机 NPU 与无人机内存极度受限且要求硬实时响应，必须依赖 C++ 确定性内存控制。']
          ],
          [
            { q: 'C++ 避免 Java/Python 类垃圾回收（GC）停顿的核心资源管理机制是？', opts: ['无限增大内存', 'RAII（依靠确定性析构函数自动即时释放）', '手动重启进程', '忽略内存泄漏'], ans: 1, exp: 'RAII 把资源释放绑定到作用域退出瞬间，既安全又无 GC 抖动。' },
            { q: '内存受限的嵌入式端侧 AI 推理引擎普遍采用哪种语言编写核心运行时？', opts: ['C/C++', 'HTML', 'SQL', '纯 Shell'], ans: 0, exp: 'C/C++ 运行时体积小、内存可控、执行效率极高。' }
          ]
        ),
        T('t16-1-3', '16.1.3', '在工业级应用中的不可替代性',
          '操作系统内核、数据库、游戏引擎、高频交易、浏览器内核与自动驾驶底座均牢牢建立在 C++ 之上。',
          [
            '四大核心阵地：==基础软件（数据库/浏览器/编译器）、3D 游戏与图形引擎、实时嵌入式/自动驾驶、高性能计算与 AI 推理引擎==。'
          ],
          {
            title: 'industrial_cpp.cpp（类型安全强约束示例）',
            code: String.raw`#include <iostream>
constexpr int MAX_LATENCY_MS = 10;
int main() {
    std::cout << "工业实时系统延迟预算 <= " << MAX_LATENCY_MS << " ms\n";
    return 0;
}`,
            output: `工业实时系统延迟预算 <= 10 ms`
          },
          [
            ['生态地位', '底层基础设施语言', '许多上层脚本语言（包括 Python 解释器 CPython 本身及 NumPy/OpenCV 核心）底层都是用 C/C++ 实现的！']
          ],
          [
            { q: '下列哪个工业领域核心引擎最典型地采用 C++ 构建？', opts: ['虚幻引擎 / 浏览器内核 / 高性能推理引擎', '纯静态博客文字排版', '普通表格填写', '网页配色表'], ans: 0, exp: '对吞吐量、帧率和微秒级延迟有苛刻要求的工业底座普遍使用 C++。' },
            { q: 'OpenCV、TensorRT、ONNX Runtime 等知名库的核心计算层使用什么语言实现？', opts: ['C++', 'CSS', 'Markdown', 'Batch'], ans: 0, exp: '它们均以 C++（及 CUDA C++）为核心实现高性能计算。' }
          ]
        ),
        T('t16-1-4', '16.1.4', '在人工智能领域的运用与趋势',
          '现代 AI 形成经典黄金分工：==Python 负责上层算法研发与胶水编排，C++/CUDA 负责底层算子加速与生产部署==！',
          [
            '大语言模型时代（如 `llama.cpp`、vLLM 底层算子、TensorRT-LLM）越来越强调 ==极致的推理吞吐与显存量化压缩==，C++ 在 AI 基础设施中的价值持续攀升！'
          ],
          {
            title: 'ai_quant_idea.cpp（模拟大模型 INT8 量化压缩存储思想）',
            code: String.raw`#include <cstdint>
#include <iostream>
int main() {
    float weight = 0.75f, scale = 127.0f;
    int8_t q = static_cast<int8_t>(weight * scale); // 4B float 压缩为 1B int8！
    std::cout << "原 float=" << weight << " -> INT8 量化值=" << static_cast<int>(q)
              << " (显存省 75%!)\n";
    return 0;
}`,
            output: `原 float=0.75 -> INT8 量化值=95 (显存省 75%!)`
          },
          [
            ['行业趋势', '“Python 写逻辑 + C++ 跑底层”的双层架构', '算法研究员用 Python 快速迭代模型，而真正把模型跑到百万并发服务器或手机本地的底层推理引擎全靠 C++。']
          ],
          [
            { q: '目前工业界 AI 系统最主流的语言协作模式是？', opts: ['全用 Python 写 GPU 驱动', 'Python 做上层接口与实验编排，C++/CUDA 实现底层算子与部署引擎', '只用汇编', '只用前端 JS'], ans: 1, exp: '兼具 Python 的研发敏捷性与 C++/CUDA 的极致硬件算力。' },
            { q: '将 32 位 `float` 权重压缩为 8 位 `int8_t` 量化存储，理论显存占用可降至原来的？', opts: ['1/2', '1/4（节省 75%）', '1/8', '不变'], ans: 1, exp: '8 bit / 32 bit = 1/4，大幅降低大模型显存瓶颈。' }
          ]
        )
      ]),

      S('s16-2', '16.2', 'C++ 在 AI 应用中的优势', [
        T('t16-2-1', '16.2.1', 'C++ 比 Python 更快的原因',
          '静态编译型原生机器码 + 无全局解释器锁（GIL） + 紧凑值类型内存布局，令纯循环计算快数十至上百倍！',
          [
            '① ==编译执行 vs 字节码解释==：C++ 提前编译成 CPU 指令；Python 运行时逐条解释字节码并做动态类型查找。',
            '② ==无对象装箱开销==：`int a[1000]` 紧凑占 4 KB；Python `list` 中每个整数都是堆上的 `PyObject` 指针对象。',
            '③ ==真多线程并行==：C++ 原生多线程无 Python 经典 GIL 锁限制！'
          ],
          {
            title: 'cpp_fast_loop.cpp（紧凑栈数组无装箱循环计算）',
            code: String.raw`#include <iostream>
int main() {
    long long s = 0;
    for (int i = 1; i <= 10000; ++i) s += 1LL * i * i;
    std::cout << "平方和 = " << s << "\n";
    return 0;
}`,
            output: `平方和 = 333383335000`
          },
          [
            ['客观认知', '为什么 Python 调 PyTorch/NumPy 也很快？', '因为当你调用 `numpy.dot` 或 `torch.matmul` 时，底层立刻切进了预编译好的 ==C++ / CUDA 算子库==在干活！慢的是纯 Python `for` 循环。']
          ],
          [
            { q: '以下哪项**不是** C++ 纯循环比 Python 快数十倍的原因？', opts: ['静态类型编译为本机机器码', '无动态对象装箱，内存连续缓存友好', '支持真多线程无 GIL 限制', 'C++ 代码字体更小'], ans: 3, exp: '编译执行、紧凑内存与无 GIL 真并发是核心性能来源。' },
            { q: 'Python 的 NumPy 矩阵运算之所以很快，是因为其核心底层由什么编写？', opts: ['纯 Python 循环', 'C/C++ 与 Fortran 高性能数学库', 'HTML', 'JavaScript'], ans: 1, exp: 'Python 仅作轻量封装，重计算全部下沉到 C/C++ 底层。' }
          ]
        ),
        T('t16-2-2', '16.2.2', '矩阵运算效率对比',
          '在 C++ 中通过行优先连续一维数组与循环重排（`i-k-j`），可把矩阵乘法缓存命中率发挥到极致！',
          [
            '矩阵乘法 $C = A \\times B$ 复杂度 $O(N^3)$；传统 `i-j-k` 循环按列跳着读 `B[k][j]` 会频繁触发缓存未命中（Cache Miss）。',
            '仅仅把内两层循环顺序调整为 ==`i-k-j`==，使 `B[k][j]` 与 `C[i][j]` 均 ==按行顺序连续读取==，同一台机器速度即可暴涨数倍！'
          ],
          {
            title: 'matmul_ikj.cpp（缓存友好的 i-k-j 矩阵乘法）',
            code: String.raw`#include <iostream>
int main() {
    int A[2][2] = {{1, 2}, {3, 4}}, B[2][2] = {{5, 6}, {7, 8}}, C[2][2]{};
    // i-k-j 顺序让内层 j 连续顺序访问 B[k][j] 和 C[i][j]，极大提高缓存命中！
    for (int i = 0; i < 2; ++i)
        for (int k = 0; k < 2; ++k)
            for (int j = 0; j < 2; ++j)
                C[i][j] += A[i][k] * B[k][j];
    std::cout << C[0][0] << " " << C[0][1] << "\n" << C[1][0] << " " << C[1][1] << "\n";
    return 0;
}`,
            output: `19 22
43 50`
          },
          [
            ['工程常识', '生产环境直接调用 BLAS / Eigen / cuBLAS', '工业级矩阵库在此基础上还融合了分块（Tiling）、SIMD AVX 指令和多线程，接近硬件理论算力上限。']
          ],
          [
            { q: '在 C++ 行优先矩阵乘法中，将 `i-j-k` 循环改为 `i-k-j` 显著提速的主要原因是？', opts: ['减少了乘法总次数', '内层沿行连续访问内存，大幅提升 CPU 缓存命中率', '变成了 $O(N^2)$', '省掉了数组'], ans: 1, exp: '计算量仍是 $N^3$，但消除了按列大跨度跳跃造成的大量 Cache Miss。' },
            { q: '两个 $N \\times N$ 矩阵做朴素矩阵乘法的时间复杂度是？', opts: ['$O(N)$', '$O(N^2)$', '$O(N^3)$', '$O(\\log N)$'], ans: 2, exp: '三层嵌套循环各走 $N$ 次，总运算量级为 $O(N^3)$。' }
          ]
        ),
        T('t16-2-3', '16.2.3', '计算机视觉处理性能',
          '高清视频每秒 30~60 帧、每帧数百万像素，C++ + OpenCV 可轻松满足实时逐像素滤波与检测需求。',
          [
            '图像本质是 ==`H × W × C` 三维像素数组==（如 RGB 三通道 `uint8_t` 灰度值 `0~255`）。',
            '用 C++ 直接按指针遍历连续像素缓冲区执行灰度化、卷积核滤波，单帧耗时可压至亚毫秒级！'
          ],
          {
            title: 'cv_grayscale.cpp（RGB 转灰度像素的紧凑公式计算）',
            code: String.raw`#include <cstdint>
#include <iostream>
uint8_t rgbToGray(uint8_t r, uint8_t g, uint8_t b) {
    // 经典人眼亮度加权公式：0.299R + 0.587G + 0.114B
    return static_cast<uint8_t>(0.299 * r + 0.587 * g + 0.114 * b);
}
int main() {
    std::cout << "RGB(100, 180, 50) 灰度值 = "
              << static_cast<int>(rgbToGray(100, 180, 50)) << "\n";
    return 0;
}`,
            output: `RGB(100, 180, 50) 灰度值 = 141`
          },
          [
            ['生态基石', 'OpenCV 的默认通道顺序是 BGR！', '使用 OpenCV C++ 读图时有个经典细节：内存像素顺序默认是 ==`B-G-R`== 而非 `R-G-B`，送入深度学习模型前常需转换通道。']
          ],
          [
            { q: '一张 100×100 的 3 通道（RGB）8 位无符号图像占用的原始像素字节数是？', opts: ['10,000 B', '30,000 B', '300 B', '1,000 B'], ans: 1, exp: '100 × 100 × 3 × 1 字节 = 30,000 字节。' },
            { q: '工业界最著名的开源 C++ 计算机视觉基础库是？', opts: ['OpenCV', 'jQuery', 'Flask', 'Word'], ans: 0, exp: 'OpenCV 核心以高度优化的 C++ 编写，广泛用于实时图像处理。' }
          ]
        ),
        T('t16-2-4', '16.2.4', '神经网络推理优化',
          '将训练好的模型部署上线，通过算子融合、低精度量化与内存池复用把推理延迟降到极致。',
          [
            '核心优化手段：① ==算子融合==（如把 `Conv + BatchNorm + ReLU` 合成一次遍历，省掉中间显存读写）；② ==FP16 / INT8 量化==；③ ==静态内存规划==（启动时一次性分配缓冲，推理过程零 `new`/`delete`）。'
          ],
          {
            title: 'fused_op.cpp（演示“加偏置 + ReLU”算子融合减少一遍内存扫描）',
            code: String.raw`#include <algorithm>
#include <iostream>
int main() {
    float x[4] = {-1.0f, 0.5f, 2.0f, -0.2f}, bias = 0.3f;
    // 算子融合：单趟循环里直接把加偏置和 ReLU 一起算完！
    for (float& v : x) v = std::max(0.0f, v + bias);
    for (float v : x) std::cout << v << " ";
    std::cout << "\n";
    return 0;
}`,
            output: `0 0.8 2.3 0.1 `
          },
          [
            ['部署链路', '训练导出 → C++ 推理引擎', '常见路线：PyTorch 训练 → 导出 ONNX / TorchScript → 交给 ==TensorRT / ONNX Runtime / LibTorch (C++)== 线上毫秒级高并发推理！']
          ],
          [
            { q: '神经网络推理优化中的“算子融合（Operator Fusion）”主要节省了什么瓶颈开销？', opts: ['减少模型文件名字长度', '大幅减少中间张量反复写回和再读出内存/显存的带宽开销', '省去显卡', '减少代码行数'], ans: 1, exp: '现代 AI 推理常受限于显存带宽，算子融合把多步留在寄存器里一气呵成。' },
            { q: '以下哪项**不是**典型的模型推理加速技术？', opts: ['INT8 / FP16 低精度量化', '算子融合', '每次推理动态重新随机训练权重', '权重剪枝'], ans: 2, exp: '推理阶段权重固定，只需前向加速，不会重新训练。' }
          ]
        ),
        T('t16-2-5', '16.2.5', '排序算法实现的差异',
          '对比 C++ `std::sort` 与 Python `list.sort()` 的底层算法差异，体会编译期模板内联的威力！',
          [
            'C++ ==`std::sort`== 底层为 ==Introsort（快排 + 堆排 + 插排）==，模板把比较函数直接 ==内联成单条 CPU 比较指令==，零函数调用开销！',
            'Python `list.sort()` 使用 ==Timsort（稳定归并 + 插排）==，虽对部分有序数据友好，但每次比较都要经 C 函数指针回调 Python 解释器比较对象，大数组纯数值排序慢于 C++。'
          ],
          {
            title: 'sort_perf.cpp（std::sort 内联比较器极速排序）',
            code: String.raw`#include <algorithm>
#include <iostream>
#include <vector>
int main() {
    std::vector<int> scores = {78, 95, 62, 88, 91};
    std::sort(scores.begin(), scores.end()); // 编译期直接内联 < 比较！
    for (int s : scores) std::cout << s << " ";
    std::cout << "\n";
    return 0;
}`,
            output: `62 78 88 91 95 `
          },
          [
            ['稳定性区别', '`std::sort` vs `std::stable_sort`', '`std::sort` 不保证相等元素原先后次序（但最快且原地 $O(\\log n)$ 空间）；需要保持相等元素原顺序请用 ==`std::stable_sort`==。']
          ],
          [
            { q: 'C++ `std::sort` 在大数据纯数值排序中比 C 的 `qsort` 更快的关键原因是？', opts: ['复杂度降到了 $O(n)$', '模板编译期可直接内联比较逻辑，省去 `qsort` 每次回调的函数指针开销', '使用了多台电脑', '不需要比较'], ans: 1, exp: '模板实例化让比较操作变成单条 CPU 指令，彻底消灭回调开销。' },
            { q: 'C++ `std::sort` 底层采用的经典混合排序算法名称是？', opts: ['冒泡排序', '内省排序（Introsort）', '猴子排序', '仅插入排序'], ans: 1, exp: 'Introsort 结合快排的速度、堆排的最坏保障和小区间插排的低常数。' }
          ]
        )
      ]),

      S('s16-3', '16.3', '面向 GPU 的 C++ 编程', [
        T('t16-3-1', '16.3.1', 'CUDA C++：GPU 并行计算的核心技术',
          'NVIDIA 推出的 GPU 并行计算平台，让 C++ 程序员能同时调度成千上万个 GPU 线程并行执行算子！',
          [
            'CPU vs GPU 架构差异：==CPU 核心少而强==，擅长复杂串行逻辑与分支；==GPU 拥有数千个轻量流处理器核心==，专为大规模数据并行（SIMT）而生！',
            '两个核心术语：==Host（主机端）== 指 CPU 与主内存；==Device（设备端）== 指 GPU 与显存！'
          ],
          {
            title: 'cuda_concept.cu（CUDA Host 与 Device 协作概念示意）',
            code: String.raw`// CUDA C++ 源文件后缀为 .cu，使用 nvcc 编译器编译
// Host (CPU) 负责调度流程；Device (GPU) 并发执行海量数据并行线程！
#include <iostream>
int main() {
    std::cout << "Host (CPU) 控制逻辑 -> Device (GPU) 数千线程并行算矩阵!\n";
    return 0;
}`,
            output: `Host (CPU) 控制逻辑 -> Device (GPU) 数千线程并行算矩阵!`
          },
          [
            ['层级结构', 'Grid（网格）→ Block（线程块）→ Thread（线程）', 'CUDA 把海量并行线程组织成三级网格结构，每个线程通过内置变量 `blockIdx`、`blockDim`、`threadIdx` 唯一识别自己该处理哪一号数据！']
          ],
          [
            { q: '在 CUDA C++ 编程模型中，Host 和 Device 分别指的是？', opts: ['GPU 和 CPU', 'CPU（主机）和 GPU（设备）', '硬盘和内存', '客户端和网页'], ans: 1, exp: 'Host 指主机 CPU 及其内存，Device 指协处理器 GPU 及其显存。' },
            { q: 'CUDA C++ 程序源码的常规文件扩展名及编译器是？', opts: ['`.py` 和 `python`', '`.cu` 和 `nvcc`', '`.java` 和 `javac`', '`.txt` 和 `ld`'], ans: 1, exp: 'CUDA 代码通常保存为 `.cu`，由 NVIDIA 的 `nvcc` 编译。' }
          ]
        ),
        T('t16-3-2', '16.3.2', 'CUDA C++ 核函数',
          '用 `__global__` 修饰、在 GPU 上由成千上万个线程并行执行的特殊函数称为核函数（Kernel）。',
          [
            '核函数限定符：==`__global__`==（CPU 调用、GPU 执行，==返回类型必须是 `void`==！）；`__device__`（仅 GPU 调、GPU 执行）；`__host__`（普通 CPU 函数）。',
            '必背一维全局线程索引公式：==`int idx = blockIdx.x * blockDim.x + threadIdx.x;`==，且必须写越界保护 `if (idx < N)`！'
          ],
          {
            title: 'cuda_kernel.cu（标准向量加法核函数写法）',
            code: String.raw`// GPU 核函数：返回类型必须为 void，每个线程并行负责计算一个元素 C[idx]
__global__ void vecAddKernel(const float* A, const float* B, float* C, int N) {
    int idx = blockIdx.x * blockDim.x + threadIdx.x;
    if (idx < N) { // 必须防最后一个 Block 多余线程越界！
        C[idx] = A[idx] + B[idx];
    }
}`,
            output: `（由 GPU 并发调度 N 个线程同时完成全部加法）`
          },
          [
            ['限定符对比', '`__global__` vs `__device__`', '`__global__` 是 ==CPU 向 GPU 发起并行任务的入口==（必为 `void`）；`__device__` 是只能被核函数在 GPU 内部调用的辅助子函数（可有返回值）。']
          ],
          [
            { q: 'CUDA C++ 中用来修饰“由 CPU 启动、在 GPU 上并行执行”的核函数的限定符是？', opts: ['`__host__`', '`__global__`', '`virtual`', '`inline`'], ans: 1, exp: '`__global__` 声明核函数，且返回类型必须为 `void`。' },
            { q: '一维线程网格中计算当前线程全局唯一索引 `idx` 的标准公式是？', opts: ['`threadIdx.x`', '`blockIdx.x * blockDim.x + threadIdx.x`', '`blockIdx.x + threadIdx.x`', '`blockDim.x * threadIdx.x`'], ans: 1, exp: '当前块号乘以每块线程数，再加上块内线程号即全局唯一索引。' }
          ]
        ),
        T('t16-3-3', '16.3.3', 'CUDA C++ 主函数与初始化',
          '`main()` 始终运行在 Host（CPU）端，负责准备输入数组并统筹整个 GPU 计算流程。',
          [
            'Host 端先准备原始输入数据（如 `std::vector<float> h_A(N), h_B(N)`），惯例用前缀 ==`h_` 表示主机端（Host）变量==，==`d_` 表示设备端（Device）显存指针==，避免混用地址崩溃！'
          ],
          {
            title: 'cuda_host_init.cu（Host 主函数初始化输入数据规范）',
            code: String.raw`#include <iostream>
#include <vector>
int main() {
    const int N = 1024;
    std::vector<float> h_A(N, 1.0f), h_B(N, 2.0f), h_C(N, 0.0f);
    std::cout << "Host 初始化完成，共 " << N << " 个 float，占 "
              << N * sizeof(float) << " 字节\n";
    return 0;
}`,
            output: `Host 初始化完成，共 1024 个 float，占 4096 字节`
          },
          [
            ['命名好习惯', '`h_` 与 `d_` 前缀隔离防错用', '绝对不能在 CPU 代码里直接解引用 `*d_A`（显存地址），也不能在 GPU 核函数里直接读写普通 `h_A`！用前缀一眼区分最安全。']
          ],
          [
            { q: 'CUDA 程序入口 `main()` 函数运行在？', opts: ['GPU 设备端', 'CPU 主机端（Host）', '显存里', '两者各跑一半'], ans: 1, exp: '程序总是从 CPU 端的 `main()` 启动，再由 `main()` 调度 GPU 核函数。' },
            { q: '在 CUDA 代码中，CPU 直接解引用 GPU 显存指针 `d_ptr` 通常会导致？', opts: ['自动拷贝回来', '段错误非法内存访问崩溃', '更快读取', '返回 0'], ans: 1, exp: '普通 `cudaMalloc` 分配的显存地址属于 GPU 地址空间，CPU 不可直接解引用。' }
          ]
        ),
        T('t16-3-4', '16.3.4', 'CUDA C++ 设备内存管理',
          '使用 `cudaMalloc` 在 GPU 显存上分配空间，用完后配对 `cudaFree` 归还显存。',
          [
            '申请显存：==`cudaMalloc((void**)&d_A, bytes);`==（注意传的是指针的地址，即二级指针！）。',
            '释放显存：==`cudaFree(d_A);`==，防止显存泄漏（OOM）。'
          ],
          {
            title: 'cuda_malloc.cu（显存申请与释放标准写法）',
            code: String.raw`// 在 GPU 显存上为数组分配 bytes 字节
size_t bytes = N * sizeof(float);
float *d_A = nullptr, *d_B = nullptr, *d_C = nullptr;
cudaMalloc(&d_A, bytes);
cudaMalloc(&d_B, bytes);
cudaMalloc(&d_C, bytes);
// ... 使用完后务必释放：
cudaFree(d_A); cudaFree(d_B); cudaFree(d_C);`,
            output: `（在 GPU 显存成功分配与释放 3 块缓冲区）`
          },
          [
            ['参数易错', '为什么 `cudaMalloc` 第一个参数要取址 `&d_A`？', '因为 `cudaMalloc` 的返回值用来返回错误码 `cudaError_t`，所以必须通过二级指针参数把新分配的显存首地址写回到 `d_A` 中！']
          ],
          [
            { q: '在 GPU 显存上动态申请内存的 CUDA API 函数是？', opts: ['`new`', '`malloc`', '`cudaMalloc`', '`gpuAlloc`'], ans: 2, exp: 'GPU 显存申请使用 `cudaMalloc`，释放配对 `cudaFree`。' },
            { q: '`cudaMalloc(&d_ptr, bytes)` 的返回值表示？', opts: ['新分配的显存指针', '操作是否成功的错误状态码 `cudaError_t`', 'GPU 核心数', '分配的字节数'], ans: 1, exp: '返回值是状态码（成功为 `cudaSuccess`），显存地址通过第一个二级指针参数传出。' }
          ]
        ),
        T('t16-3-5', '16.3.5', 'CUDA C++ 数据传输',
          '使用 `cudaMemcpy` 通过 PCIe 总线在主机内存（Host）与显卡显存（Device）之间搬运数据。',
          [
            '签名：==`cudaMemcpy(目标指针, 源指针, 字节数, 拷贝方向);`==。',
            '常见方向枚举：==`cudaMemcpyHostToDevice`==（CPU → GPU 送入输入数据）与 ==`cudaMemcpyDeviceToHost`==（GPU → CPU 取回计算结果）。'
          ],
          {
            title: 'cuda_memcpy.cu（将输入数组从主机内存拷贝到显存）',
            code: String.raw`// 方向：Host -> Device（送数据上显卡）
cudaMemcpy(d_A, h_A.data(), bytes, cudaMemcpyHostToDevice);
cudaMemcpy(d_B, h_B.data(), bytes, cudaMemcpyHostToDevice);`,
            output: `（数据通过 PCIe 总线拷贝进 GPU 显存）`
          },
          [
            ['性能瓶颈', 'PCIe 拷贝比 GPU 内部计算慢得多！', '优化 GPU 程序的重要原则：==尽量减少 Host 与 Device 之间来回拷贝数据的次数==，能留在显存里连续算多步就别中途拷回 CPU！']
          ],
          [
            { q: '把 CPU 内存中的输入数据传送到 GPU 显存，`cudaMemcpy` 第四个方向参数应填？', opts: ['`cudaMemcpyDeviceToHost`', '`cudaMemcpyHostToDevice`', '`cudaMemcpyHostToHost`', '`cudaMemcpyDeviceToDevice`'], ans: 1, exp: '从主机到设备即 `HostToDevice`。' },
            { q: '`cudaMemcpy(dst, src, size, dir)` 中前两个参数的顺序是？', opts: ['先源后目标', '先目标（dst）后源（src）', '顺序随意', '只填目标'], ans: 1, exp: '与标准 C 的 `memcpy` 一致，永远是目标地址在前、源地址在后。' }
          ]
        ),
        T('t16-3-6', '16.3.6', 'CUDA C++ 核函数调用',
          '用特有的三尖括号 `<<<gridDim, blockDim>>>` 配置并行规模并异步启动 GPU 核函数！',
          [
            '调用语法：==`kernelName<<<blocksPerGrid, threadsPerBlock>>>(实参...);`==。',
            '经典向上取整网格公式：设每块线程数 `threads = 256`，总块数 ==`blocks = (N + threads - 1) / threads`==，保证总线程数 ≥ `N` 覆盖全部元素！'
          ],
          {
            title: 'cuda_launch.cu（配置执行网格并启动 GPU 核函数）',
            code: String.raw`int threadsPerBlock = 256;
int blocksPerGrid = (N + threadsPerBlock - 1) / threadsPerBlock; // 向上取整！
vecAddKernel<<<blocksPerGrid, threadsPerBlock>>>(d_A, d_B, d_C, N);
cudaDeviceSynchronize(); // 等待 GPU 异步计算彻底完成`,
            output: `（启动 ceil(N/256) 个 Block × 256 线程并发完成运算）`
          },
          [
            ['异步细节', '启动核函数后 CPU 会立刻往下走！', '核函数启动默认是==异步的==（CPU 下达任务后立即继续执行下一行），若要计时或打印需调用 `cudaDeviceSynchronize()` 同步等待！']
          ],
          [
            { q: '处理 `N = 1000` 个元素，每线程块开 `256` 线程，最少需要启动几个 Block？', opts: ['3 个', '4 个（`(1000 + 255) / 256 = 4`）', '256 个', '1000 个'], ans: 1, exp: '3×256=768 不够，须向上取整开 4 个 Block（共 1024 线程，并在核函数内用 `if (idx < 1000)` 护栏）。' },
            { q: 'CUDA 启动核函数时配置线程块与线程数的专有语法符号是？', opts: ['`[[...]]`', '`<<<blocks, threads>>>`', '`((...))`', '`{{...}}`'], ans: 1, exp: '三尖括号 `<<<grid, block>>>` 是 CUDA 核函数启动配置语法。' }
          ]
        ),
        T('t16-3-7', '16.3.7', 'CUDA C++ 结果回传与资源释放',
          'GPU 计算完成后，将结果从显存拷回主机内存验证输出，并及时释放所有显存与主机资源。',
          [
            '结果回传：==`cudaMemcpy(h_C.data(), d_C, bytes, cudaMemcpyDeviceToHost);`==（该调用内部隐含同步，会自动等之前的核函数跑完再拷贝）。',
            '收尾清理：对每一块 `cudaMalloc` 申请的显存配对调用 ==`cudaFree`==！'
          ],
          {
            title: 'cuda_finish.cu（拷回计算结果并清理显存）',
            code: String.raw`// 1. Device -> Host 拷回结果（隐式等待核函数结束）
cudaMemcpy(h_C.data(), d_C, bytes, cudaMemcpyDeviceToHost);
// 2. 验证结果并释放显存
std::cout << "C[0] = " << h_C[0] << "\n";
cudaFree(d_A); cudaFree(d_B); cudaFree(d_C);`,
            output: `C[0] = 3`
          },
          [
            ['排错习惯', '养成检查 `cudaGetLastError()` 的习惯', 'GPU 核函数内部越界不会像 CPU 那样马上弹窗，检查 CUDA 返回码和 `cudaGetLastError()` 是排错利器！']
          ],
          [
            { q: '将 GPU 计算结果传回 CPU 内存时，`cudaMemcpy` 的方向应设为？', opts: ['`cudaMemcpyHostToDevice`', '`cudaMemcpyDeviceToHost`', '`cudaMemcpyDefault`', '无需拷贝'], ans: 1, exp: '从设备（GPU）拷回主机（CPU）为 `DeviceToHost`。' },
            { q: '释放 `cudaMalloc` 申请的显存必须调用？', opts: ['`delete[]`', '`free()`', '`cudaFree()`', '`close()`'], ans: 2, exp: '显存与主机堆分属不同内存管理器，必须使用 `cudaFree` 释放。' }
          ]
        ),
        T('t16-3-8', '16.3.8', 'CUDA C++ 编程结构化模式',
          '把前面 6 步串联成一张经典「五步曲标准骨架」，几乎所有 GPU 加速程序都遵循这一固定范式！',
          [
            'CUDA 标准五步结构化模式：==① Host 初始化数据 → ② `cudaMalloc` 分配显存 → ③ `cudaMemcpy` (H2D) 传入数据 → ④ `kernel<<<G,B>>>` 并行计算 → ⑤ `cudaMemcpy` (D2H) 拷回结果 + `cudaFree` 释放显存==！'
          ],
          {
            title: 'cuda_pattern.cu（CUDA 完整五步结构化标准模板）',
            code: String.raw`// 1. Host 数据初始化 -> h_A, h_B, h_C
// 2. Device 显存申请 -> cudaMalloc(&d_A, bytes) ...
// 3. 数据上传 (H2D)  -> cudaMemcpy(d_A, h_A, bytes, cudaMemcpyHostToDevice)
// 4. 启动 GPU 核函数 -> vecAdd<<<blocks, 256>>>(d_A, d_B, d_C, N)
// 5. 回传结果并释放  -> cudaMemcpy(h_C, d_C, bytes, cudaMemcpyDeviceToHost) + cudaFree(...)`,
            output: `（完整的 GPU 并行计算五步标准流水线）`
          },
          [
            ['一句口诀', '初始化 → 划显存 → 拷上去 → 核函数并发算 → 拷回来并释放！', '背熟这五步骨架，写任何向量、图像或矩阵 CUDA 加速程序都清晰有条理。']
          ],
          [
            { q: '标准 CUDA C++ 程序的五步结构化流程中，紧接在 `cudaMalloc` 之后的通常是？', opts: ['`cudaFree`', '`cudaMemcpy(..., HostToDevice)` 将输入上传到显存', '`cudaMemcpy(..., DeviceToHost)`', '关闭程序'], ans: 1, exp: '申请好显存后，先把输入数据从主机内存上传到 GPU 显存，才能启动核函数运算。' },
            { q: '为什么 GPU 计算适合深度学习矩阵运算而不适合复杂多分支逻辑？', opts: ['GPU 采用大规模同指令多数据并行架构，大量简单重复浮点算术吞吐极高', 'GPU 不支持整数', 'GPU 显存无限大', 'GPU 不需要电源'], ans: 0, exp: 'GPU 堆叠了数千运算单元，极度契合张量并行计算。' }
          ]
        )
      ]),

      S('s16-4', '16.4', 'C++ 在深度学习框架底层设计中的应用', [
        T('t16-4-1', '16.4.1', 'C++ 在 TensorFlow 框架中的作用',
          'TensorFlow 上层虽提供友好 Python API，但其计算图调度、算子内核、XLA 编译器与移动端部署全由 C++ 驱动！',
          [
            '核心职责：==张量内存管理与计算图（Graph）执行引擎==、==CPU/GPU 高性能算子 Kernel==、以及面向手机与嵌入式设备的 ==TensorFlow Lite (C++)== 轻量推理框架。'
          ],
          {
            title: 'tf_arch.cpp（框架分层示意：Python 定义图 -> C++ 运行时执行）',
            code: String.raw`#include <iostream>
int main() {
    std::cout << "[Python 前端] 定义网络结构 -> [C++ 核心引擎] 图优化 + 调度 CUDA 算子执行\n";
    return 0;
}`,
            output: `[Python 前端] 定义网络结构 -> [C++ 核心引擎] 图优化 + 调度 CUDA 算子执行`
          },
          [
            ['关键优势', '一份 C++ 内核支撑全平台部署', '模型在 Python 训练保存为 `SavedModel` / `.tflite` 后，可脱离 Python 环境直接在纯 C++ 服务器或安卓/嵌入式设备上高速运行！']
          ],
          [
            { q: 'TensorFlow 框架的底层核心计算引擎、图调度与张量算子主要使用哪种语言编写？', opts: ['纯 Python', 'C++（结合 CUDA）', 'Ruby', 'PHP'], ans: 1, exp: 'TensorFlow 底层引擎与跨平台算子均以高性能 C++ 为核心实现。' },
            { q: '在手机、物联网等边缘设备上运行 TensorFlow 模型常使用基于 C++ 的？', opts: ['TensorFlow Lite (LiteRT)', 'Notepad', 'Photoshop', 'HTML5'], ans: 0, exp: 'TensorFlow Lite 用精简 C++ 实现低内存、低延迟的端侧推理。' }
          ]
        ),
        T('t16-4-2', '16.4.2', 'C++ 在 PyTorch 框架中的作用',
          'PyTorch 的灵魂底层是纯 C++ 张量库 ==ATen==、自动求导引擎 ==Autograd (C++)== 以及可独立部署的 C++ 前端 ==LibTorch==！',
          [
            '三大核心 C++ 基石：① ==ATen==（C++ 基础张量与上千个 CPU/CUDA 算子库）；② ==C++ Autograd==（记录动态计算图并执行反向传播）；③ ==LibTorch==（官方 C++ API，支持无 Python 依赖的高并发生产部署）。'
          ],
          {
            title: 'libtorch_style.cpp（LibTorch C++ 前端推理调用风格示意）',
            code: String.raw`// 典型 LibTorch C++ 推理伪代码骨架（与 Python PyTorch 几乎一一对应！）
// #include <torch/script.h>
// auto model = torch::jit::load("model.pt");
// torch::Tensor input = torch::ones({1, 3, 224, 224});
// torch::Tensor out = model.forward({input}).toTensor();
#include <iostream>
int main() {
    std::cout << "LibTorch 让 C++ 像 Python 一样简洁地加载并推理 PyTorch 模型！\n";
    return 0;
}`,
            output: `LibTorch 让 C++ 像 Python 一样简洁地加载并推理 PyTorch 模型！`
          },
          [
            ['组件对应', 'ATen vs LibTorch', '==ATen== 是 PyTorch 最底层的 C++ 张量计算库；==LibTorch== 是暴露给 C++ 开发者用来直接写训练/推理应用的完整 C++ 接口库。']
          ],
          [
            { q: 'PyTorch 框架中负责底层张量数据结构与核心算子实现的 C++ 基础库称为？', opts: ['ATen', 'Flask', 'Django', 'Pandas'], ans: 0, exp: 'ATen（A TENsor library）是 PyTorch 底层核心 C++ 张量库。' },
            { q: '要在无 Python 环境的 C++ 生产服务器上直接加载运行导出的 PyTorch 模型，应使用？', opts: ['LibTorch (TorchScript C++ API)', '纯 CSS', 'pip install', 'IDLE'], ans: 0, exp: 'LibTorch 提供独立纯 C++ 推理运行时，彻底摆脱 Python GIL 与解释器开销。' }
          ]
        ),
        T('t16-4-3', '16.4.3', 'C++ 在深度学习框架中的混合编程',
          '通过 `pybind11` 等跨语言绑定工具，把手写的高性能 C++/CUDA 自定义算子无缝暴露为 Python 函数调用！',
          [
            '混合编程黄金工具：==`pybind11`==（轻量级仅头文件 C++11 库），只需几行 `PYBIND11_MODULE` 宏就能把 C++ 函数/类包装成 Python 扩展模块 `.so` / `.pyd`！',
            '工作流：==Python 写整体训练框架 + 瓶颈算子下沉为 C++/CUDA 扩展==，兼得开发效率与极致性能！'
          ],
          {
            title: 'pybind11_demo.cpp（pybind11 暴露 C++ 高速函数给 Python）',
            code: String.raw`// C++ 自定义算子经 pybind11 导出后，Python 中直接 import myops; myops.fast_add(3, 5)
// #include <pybind11/pybind11.h>
int fast_add(int a, int b) { return a + b; }
// PYBIND11_MODULE(myops, m) {
//     m.def("fast_add", &fast_add, "高速 C++ 加法算子");
// }
#include <iostream>
int main() {
    std::cout << "C++ 核心算子结果 fast_add(3, 5) = " << fast_add(3, 5) << "\n";
    return 0;
}`,
            output: `C++ 核心算子结果 fast_add(3, 5) = 8`
          },
          [
            ['最佳实践', '什么时候需要做 Python + C++ 混合编程？', '当性能分析（Profiling）发现某个自定义数据预处理或新论文算子在 Python 循环里成为瓶颈，且现有框架没有内置算子时，就用 C++/CUDA + `pybind11` 加速！']
          ],
          [
            { q: '在深度学习框架（如 PyTorch）中最常用、用于将 C++ 函数/类无缝绑定暴露给 Python 调用的库是？', opts: ['`pybind11`', '`iostream`', '`iomanip`', '`fstream`'], ans: 0, exp: '`pybind11` 是目前 PyTorch 等主流 AI 框架官方采用的轻量级 C++/Python 绑定库。' },
            { q: 'AI 项目采用 Python 与 C++ 混合编程的核心目的是？', opts: ['增加代码复杂度', '兼顾 Python 的快速实验敏捷性与 C++/CUDA 的极致计算性能', '淘汰 C++', '避免使用数组'], ans: 1, exp: '“前端敏捷开发 + 后端极致算力”是现代 AI 工程的标准架构。' }
          ]
        )
      ])
    ]
  });

  // ==================== 附录 A ASCII 码表 ====================
  registerChapter({
    id: 'appendixA',
    title: '附录 A ASCII 码表',
    desc: '高频必背 ASCII 编码速查对照表、字符转数值技巧与大小写换算规律。',
    sections: [
      L('t-app-a', '附录 A', '常用 ASCII 码速查表与转换规律',
        'ASCII 码使用 7 位二进制（0~127）对英文字符、数字与控制符编码，记住 4 个锚点即可推算所有常用字符！',
        [
          '期末必背 ==四大关键锚点==：空字符 ==`\'\\0\' = 0`==、空格 ==`\' \' = 32`==、数字 ==`\'0\' = 48`==、大写 ==`\'A\' = 65`==、小写 ==`\'a\' = 97`==！',
          '三大实用换算技巧：① 字符数字转整数：==`ch - \'0\'`==；② 大写转小写：==`ch + 32`==（即 `ch - \'A\' + \'a\'`）；③ 小写转大写：==`ch - 32`==。',
          {
            table: {
              headers: ['十进制', '十六进制', '字符 / 含义', '常见考点与备注'],
              rows: [
                ['`0`', '`0x00`', '`\'\\0\'` (NUL)', '==C 风格字符串结束标志=='],
                ['`9` / `10`', '`0x09` / `0x0A`', '`\'\\t\'` / `\'\\n\'`', '水平制表符 Tab / 换行符 LF'],
                ['`32`', '`0x20`', '`\' \'` (Space)', '空格字符（比 `\'0\'` 小，`cin >>` 默认跳过）'],
                ['`48 ~ 57`', '`0x30 ~ 0x39`', '`\'0\' ~ \'9\'`', '==`\'0\' = 48`==，连续递增，`ch - \'0\'` 得数字值'],
                ['`65 ~ 90`', '`0x41 ~ 0x5A`', '`\'A\' ~ \'Z\'`', '==`\'A\' = 65`==，共 26 个连续大写字母'],
                ['`97 ~ 122`', '`0x61 ~ 0x7A`', '`\'a\' ~ \'z\'`', '==`\'a\' = 97`==，比对应大写字母恒大 ==`32`==']
              ]
            }
          }
        ],
        {
          title: 'ascii_tools.cpp（字符数字转数值与大小写互转）',
          code: String.raw`#include <iostream>
int main() {
    char d = '7';
    int num = d - '0';          // '7'(55) - '0'(48) = 7
    char lo = 'G' + ('a' - 'A'); // 大写转小写 (+32) -> 'g'
    std::cout << "字符 '7' -> 数字 " << num << ", 'G' -> '" << lo << "'\n";
    return 0;
}`,
          output: `字符 '7' -> 数字 7, 'G' -> 'g'`
        },
        [
          ['易混对比', '大小顺序：空格(32) < 数字(48) < 大写(65) < 小写(97)', '记住 ==“空 < 数 < 大 < 小”== 四个字，字典序比较字符大小（如 `\'9\' < \'A\' < \'a\'`）一秒出答案！']
        ],
        [
          { q: '已知 `\'a\'` 的 ASCII 码为 97，则大写字母 `\'D\'` 的 ASCII 码是？', opts: ['`67`', '`68`', '`69`', '`100`'], ans: 1, exp: '`\'A\'` 为 `97 - 32 = 65`，`\'D\' = 65 + 3 = 68`。' },
          { q: '将数字字符 `char c = \'8\';` 转换成整型数值 `8` 的正确表达式是？', opts: ['`int(c)`', '`c - \'0\'`', '`c + \'0\'`', '`c - 32`'], ans: 1, exp: '`\'8\'` 的编码为 `56`，减去 `\'0\'`（48）恰好得到整数 `8`。' }
        ]
      )
    ]
  });
})();
