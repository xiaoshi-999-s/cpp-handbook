// 第11章 继承与派生 / 第12章 多态 / 第13章 模板
(function () {
  const { registerChapter, S, L, T } = window.CPP_BOOK;

  // ==================== 第11章 继承与派生 ====================
  registerChapter({
    id: 'ch11',
    title: '第11章 继承与派生',
    desc: '公有/保护/私有继承权限变换、继承构造拷贝顺序、多重继承二义性与虚基类。',
    sections: [
      L('t11-1', '11.1', '继承关系和派生类的概念',
        '在已有基类（父类）的基础上扩展新功能构成派生类（子类），实现代码复用与层次抽象。',
        [
          '语法：==`class 派生类名 : 继承方式 基类名 { ... };`==（若省略继承方式，`class` 默认 ==`private`== 继承，`struct` 默认 `public` 继承）。',
          '派生类拥有基类的全部数据成员（即使 `private` 成员也占子类内存，只是不能直接访问），并可新增成员或改写行为。',
          '不继承给派生类的特殊成员：==构造函数、析构函数、赋值运算符 `=` 与友元关系==。'
        ],
        {
          title: 'inherit_intro.cpp（Animal 基类与 Dog 派生类）',
          code: String.raw`#include <iostream>
#include <string>
class Animal {
public:
    std::string name;
    void eat() const { std::cout << name << " 正在进食\n"; }
};
class Dog : public Animal {
public:
    void bark() const { std::cout << name << ": 汪汪!\n"; }
};
int main() {
    Dog d; d.name = "旺财";
    d.eat(); d.bark();
    return 0;
}`,
          output: `旺财 正在进食
旺财: 汪汪!`
        },
        [
          ['概念对应', '基类/父类 vs 派生类/子类', '从父类生成子类叫==派生==，子类获取父类特性叫==继承==；日常工程 99% 采用表达 “is-a” 关系的 ==`public` 公有继承==。']
        ],
        [
          { q: '`class Derived : Base {};` 未显式写明继承方式时，默认采用？', opts: ['公有继承', '保护继承', '私有继承', '编译报错'], ans: 2, exp: '使用 `class` 定义派生类时默认是 `private` 继承。' },
          { q: '基类的 `private` 数据成员在派生类对象中是否占用内存空间？', opts: ['不占用', '占用内存，只是派生类成员函数不能直接访问', '自动变成 `public`', '被编译器删掉'], ans: 1, exp: '派生类完整包含基类子对象，基类 `private` 成员占内存但须经基类公有/保护接口间接操作。' }
        ]
      ),

      S('s11-2', '11.2', '单一继承', [
        T('t11-2-1', '11.2.1', '公有继承',
          '最常用的继承方式：基类 `public` 和 `protected` 成员在派生类中保持原有权限不变！',
          [
            '权限变化：`public` → ==`public`==；`protected` → ==`protected`==；`private` → ==不可直接访问==。',
            '公有继承支持 ==赋值兼容原则==：派生类对象可当作基类使用（`Base* p = &derived;`）。'
          ],
          {
            title: 'public_inherit.cpp（公有继承权限验证）',
            code: String.raw`#include <iostream>
class Base {
public:    int pub = 1;
protected: int pro = 2;
private:   int pri = 3;
};
class Sub : public Base {
public:
    void show() const { std::cout << "类内可访 pub=" << pub << ", pro=" << pro << "\n"; }
};
int main() {
    Sub s; s.show();
    std::cout << "类外可访 s.pub=" << s.pub << "\n";
    return 0;
}`,
            output: `类内可访 pub=1, pro=2
类外可访 s.pub=1`
          },
          [
            ['口诀速记', '三种继承权限一句话通杀', '基类 `private` ==永远不可直接访问==；其余成员取 ==“原权限”与“继承方式”中更严格的那一个==！']
          ],
          [
            { q: '公有继承下，基类的 `protected` 成员在派生类中的访问权限变为？', opts: ['`public`', '`protected`', '`private`', '不可访问'], ans: 1, exp: '公有继承不降低基类 `public`/`protected` 的权限，故仍为 `protected`。' },
            { q: '公有继承下，类外部代码可以直接访问派生类从基类继承来的哪种成员？', opts: ['仅 `public` 成员', '`public` 和 `protected`', '全部成员', '均不可访问'], ans: 0, exp: '`protected` 仅允许类和派生类内部访问，类外部只能访问 `public`。' }
          ]
        ),
        T('t11-2-2', '11.2.2', '保护继承',
          '将基类的 `public` 和 `protected` 成员在派生类中统统降级为 `protected`。',
          [
            '权限变化：`public` → ==`protected`==；`protected` → ==`protected`==；`private` → ==不可直接访问==。',
            '效果：外部对象不能直接访问基类原有公有接口，但 ==派生类自己及它的孙子类== 内部依然可以继续访问！'
          ],
          {
            title: 'protected_inherit.cpp（保护继承向孙子类继续传递权限）',
            code: String.raw`#include <iostream>
class Base { public: int val = 10; };
class Mid : protected Base {};
class Leaf : public Mid {
public:
    void show() const { std::cout << "孙子类仍可访问 val=" << val << "\n"; }
};
int main() { Leaf lf; lf.show(); return 0; }`,
            output: `孙子类仍可访问 val=10`
          },
          [
            ['核心区分', '保护继承 vs 私有继承', '对于第一代子类，两者外部都不可见；区别在于==第二代孙子类==：保护继承下孙子类==还能访问==，私有继承下孙子类==彻底不能访问==！']
          ],
          [
            { q: '保护继承下，基类的 `public` 成员在派生类中变成什么权限？', opts: ['`public`', '`protected`', '`private`', '不可访问'], ans: 1, exp: '`public` 与 `protected` 取更严格者即 `protected`。' },
            { q: '保护继承后，派生类对象在 `main()` 中能直接调用基类的 `public` 成员函数吗？', opts: ['能', '不能（已降级为 `protected`）', '加 `static` 可以', '视情况'], ans: 1, exp: '`protected` 成员禁止类外部直接通过对象访问。' }
          ]
        ),
        T('t11-2-3', '11.2.3', '私有继承',
          '将基类的 `public` 和 `protected` 成员在派生类中全部降级为 `private`。',
          [
            '权限变化：`public` → ==`private`==；`protected` → ==`private`==；`private` → ==不可直接访问==。',
            '私有继承表示“根据某类实现”，外部与再下一代孙子类均无法访问基类成员（工程上常改用成员组合替代）。'
          ],
          {
            title: 'private_inherit.cpp（私有继承封装底层实现）',
            code: String.raw`#include <iostream>
class Timer { public: void tick() const { std::cout << "嘀嗒!\n"; } };
class Watch : private Timer {
public:
    void start() const { tick(); } // 仅在 Watch 内部复用 Timer
};
int main() {
    Watch w; w.start(); // w.tick() 在类外不可访问！
    return 0;
}`,
            output: `嘀嗒!`
          },
          [
            ['易混注意', '私有继承后不支持基类指针指向子类', '只有 ==`public` 公有继承== 才允许类外把 `Derived*` 隐式转成 `Base*`！']
          ],
          [
            { q: '在私有继承下，若 `C` 公有继承自 `B`，`B` 私有继承自 `A`，则 `C` 中能否访问 `A` 的公有成员？', opts: ['可以', '不可以（在 `B` 中已全部变成 `private`）', '仅能读不能写', '取决于变量类型'], ans: 1, exp: '`A` 的成员在 `B` 中已降为 `private`，对 `B` 的派生类 `C` 不可见。' },
            { q: '若希望表达“学生是一个人（is-a）”的关系，应选用？', opts: ['公有继承', '私有继承', '保护继承', '友元类'], ans: 0, exp: '公有继承完整保留基类对外接口，准确表达 is-a 关系。' }
          ]
        ),
        T('t11-2-4', '11.2.4', '继承下的构造函数',
          '派生类构造函数必须在初始化列表中调用基类构造函数来初始化基类部分。',
          [
            '==构造顺序==：先调用 ==基类构造函数== → 再构造派生类成员对象 → 最后执行派生类自身构造函数体！',
            '若基类没有无参默认构造函数，派生类 ==必须在初始化列表显式写 `Base(args)`==，否则编译报错！',
            '析构顺序与构造严格相反：==先析构派生类，再析构基类==。'
          ],
          {
            title: 'inherit_ctor.cpp（派生类初始化列表显式调用基类构造）',
            code: String.raw`#include <iostream>
#include <string>
class Person {
    std::string name_;
public:
    explicit Person(std::string n) : name_(std::move(n)) { std::cout << "[1] Person\n"; }
    ~Person() { std::cout << "[~1] Person\n"; }
};
class Student : public Person {
    int id_;
public:
    Student(std::string n, int id) : Person(std::move(n)), id_(id) {
        std::cout << "[2] Student #" << id_ << "\n";
    }
    ~Student() { std::cout << "[~2] Student\n"; }
};
int main() { Student s("小明", 101); return 0; }`,
            output: `[1] Person
[2] Student #101
[~2] Student
[~1] Person`
          },
          [
            ['常见错误', '不能在派生类初始化列表直接写基类成员名', '想初始化继承自 `Person` 的 `name_`，不能写 `: name_(n)`，必须委托给基类构造函数 ==`: Person(n)`==！']
          ],
          [
            { q: '创建派生类对象时，基类构造函数与派生类构造函数的调用次序是？', opts: ['先派生类，后基类', '先基类，后派生类', '同时并行', '随机'], ans: 1, exp: '必须先建好基类子对象，再构建派生类新增部分。' },
            { q: '若基类只定义了一个带参构造函数 `Base(int x)`，则派生类构造函数必须？', opts: ['什么都不用写', '在初始化列表中显式调用 `Base(实参)`', '在函数体里写 `Base(x);`', '把基类改为 `struct`'], ans: 1, exp: '基类无默认构造时，派生类初始化列表必须显式传参初始化基类。' }
          ]
        ),
        T('t11-2-5', '11.2.5', '继承下的拷贝构造函数',
          '当派生类自己手写拷贝构造函数时，务必在初始化列表中显式调用基类的拷贝构造函数！',
          [
            '若不手写派生类拷贝构造，编译器会自动逐个调用基类拷贝构造和成员拷贝构造。',
            '一旦手写派生类拷贝构造却 ==忘了在初始化列表写 `Base(other)`==，编译器会偷偷去调基类的 ==无参默认构造==，导致基类数据丢失没拷贝过来！'
          ],
          {
            title: 'inherit_copy.cpp（派生类拷贝构造正确传递基类部分）',
            code: String.raw`#include <iostream>
struct Base {
    int a;
    explicit Base(int x = 0) : a(x) {}
    Base(const Base& o) : a(o.a) { std::cout << "  [Base 拷贝]\n"; }
};
struct Sub : Base {
    int b;
    Sub(int x, int y) : Base(x), b(y) {}
    // 关键：显式调用 Base(o) 拷贝基类子对象！
    Sub(const Sub& o) : Base(o), b(o.b) { std::cout << "  [Sub 拷贝]\n"; }
};
int main() {
    Sub s1(10, 20);
    Sub s2 = s1;
    std::cout << "s2=(" << s2.a << "," << s2.b << ")\n";
    return 0;
}`,
            output: `  [Base 拷贝]
  [Sub 拷贝]
s2=(10,20)`
          },
          [
            ['赋值同理', '派生类手写 `operator=` 也别忘调基类赋值', '手写派生类拷贝赋值运算符时，函数体第一句应写 ==`Base::operator=(rhs);`==，确保基类数据同步完成赋值！']
          ],
          [
            { q: '派生类手写拷贝构造 `Sub(const Sub& o) : b(o.b) {}` 忘记调用 `Base(o)`，则基类部分会？', opts: ['自动深拷贝 `o` 的基类数据', '调用基类的默认无参构造函数（丢失原基类数据）', '保留垃圾值', '自动跳过构造'], ans: 1, exp: '未显式指定 `Base(o)` 时编译器默认调用 `Base()` 无参构造。' },
            { q: '为什么可以直接把 `const Sub& o` 传给 `Base(const Base&)`？', opts: ['强制内存覆盖', '公有派生类引用可自动向上绑定到基类引用（赋值兼容）', '编译器忽略类型', '因为两者大小一样'], ans: 1, exp: '公有继承支持派生类引用无缝绑定基类引用，精确提取出基类子对象部分。' }
          ]
        )
      ]),

      S('s11-3', '11.3', '多重继承', [
        T('t11-3-1', '11.3.1', '多重继承的定义方法',
          '一个派生类同时继承两个或多个基类，汇集多方特性。',
          [
            '语法：`class C : public A, public B { ... };` —— ==每个基类前都要单独写继承方式==，否则漏写的那一个默认按 `private` 继承！'
          ],
          {
            title: 'multi_inherit.cpp（同时继承多个基类能力）',
            code: String.raw`#include <iostream>
struct Flyable  { void fly()  const { std::cout << "起飞! "; } };
struct Swimmable{ void swim() const { std::cout << "游泳!\n"; } };
class Duck : public Flyable, public Swimmable {};

int main() {
    Duck d; d.fly(); d.swim();
    return 0;
}`,
            output: `起飞! 游泳!`
          },
          [
            ['极易漏写', '`class C : public A, B` 中 `B` 的继承方式！', '只写一个 `public` 仅对 `A` 生效，==`B` 会悄悄变成私有继承==！必须逐个写明 `public A, public B`。']
          ],
          [
            { q: '定义 `class C : public A, B {};`，类 `C` 对 `B` 采用的继承方式是？', opts: ['公有继承', '保护继承', '私有继承', '虚继承'], ans: 2, exp: '每个基类都须单独指定继承方式，未写时 `class` 默认私有继承。' },
            { q: '多重继承是指？', opts: ['`A -> B -> C` 多层单继承', '一个派生类同时拥有多个直接基类', '一个基类有多个子类', '定义多个对象'], ans: 1, exp: '多重继承指单个派生类同时继承两个及以上直接基类。' }
          ]
        ),
        T('t11-3-2', '11.3.2', '多重继承下的构造和析构顺序',
          '多个直接基类的构造严格按照“类派生表中的声明顺序”依次执行，与初始化列表书写顺序无关！',
          [
            '若声明 `class C : public B1, public B2`，即使初始化列表写成 `: B2(), B1()`，依然严格按 ==`B1 → B2 → C`== 构造！',
            '析构则严格按相反顺序：==`~C → ~B2 → ~B1`==。'
          ],
          {
            title: 'multi_ctor_order.cpp（派生表顺序决定构造顺序）',
            code: String.raw`#include <iostream>
struct A { A(){ std::cout << "A "; } ~A(){ std::cout << "~A "; } };
struct B { B(){ std::cout << "B "; } ~B(){ std::cout << "~B "; } };
struct C : public A, public B {
    C() : B(), A() { std::cout << "C | "; } // 依然先 A 后 B！
    ~C() { std::cout << "~C "; }
};
int main() { C c; return 0; }`,
            output: `A B C | ~C ~B ~A `
          },
          [
            ['必考结论', '到底谁决定构造顺序？', '记住一条铁律：==永远看声明顺序（派生类头部基类顺序、类内成员声明顺序），永远不看初始化列表顺序！==']
          ],
          [
            { q: '类 `class D : public B, public A` 中构造函数写 `D() : A(), B() {}`，实际构造顺序是？', opts: ['`A -> B -> D`', '`B -> A -> D`', '`D -> B -> A`', '`D -> A -> B`'], ans: 1, exp: '严格依照类定义头部基类列表顺序 `B -> A`，最后执行 `D`。' },
            { q: '上述类 `D` 对象销毁时的析构顺序是？', opts: ['`~B -> ~A -> ~D`', '`~D -> ~A -> ~B`', '`~D -> ~B -> ~A`', '`~A -> ~B -> ~D`'], ans: 1, exp: '与构造顺序 `B -> A -> D` 严格相反，即 `~D -> ~A -> ~B`。' }
          ]
        ),
        T('t11-3-3', '11.3.3', '对象成员与基类的构造及析构顺序',
          '当派生类既有基类、又有子对象成员时，牢记高校期末必考的“四步构造全序”！',
          [
            '完整构造顺序：==① 虚基类 → ② 直接基类（按派生表顺序）→ ③ 子对象成员（按类内声明顺序）→ ④ 派生类自身构造函数体==！',
            '完整析构顺序：==④ → ③ → ② → ①（完全镜像逆序）==。'
          ],
          {
            title: 'full_order.cpp（基类 + 对象成员 + 派生类完整构造顺序实测）',
            code: String.raw`#include <iostream>
struct Base   { Base()  { std::cout << "1.Base\n"; } ~Base()  { std::cout << "~1.Base\n"; } };
struct Member { Member(){ std::cout << "2.Member\n"; } ~Member(){ std::cout << "~2.Member\n"; } };
struct Sub : public Base {
    Member m;
    Sub()  { std::cout << "3.Sub\n"; }
    ~Sub() { std::cout << "~3.Sub\n"; }
};
int main() { Sub s; return 0; }`,
            output: `1.Base
2.Member
3.Sub
~3.Sub
~2.Member
~1.Base`
          },
          [
            ['一句话记死', '先老爸（基类），再零件（成员对象），最后自己（派生类）！', '析构时原路倒着拆：先自己，再零件，最后老爸！']
          ],
          [
            { q: '派生类 `Sub` 继承自 `Base` 且内部含成员对象 `M m;`，创建 `Sub` 对象时的构造顺序是？', opts: ['`M -> Base -> Sub`', '`Base -> M -> Sub`', '`Sub -> Base -> M`', '`Base -> Sub -> M`'], ans: 1, exp: '永远是先直接基类 `Base`，再类内成员对象 `M`，最后派生类 `Sub`。' },
            { q: '销毁上述 `Sub` 对象时，第二个被调用的析构函数是？', opts: ['`~Sub()`', '`~M()`', '`~Base()`', '不确定'], ans: 1, exp: '析构顺序为 `~Sub -> ~M -> ~Base`，故第 2 个是 `~M()`。' }
          ]
        ),
        T('t11-3-4', '11.3.4', '二义性问题',
          '多重继承中两个基类含同名成员，或菱形继承出现两份祖先副本时，直接访问会触发二义性报错。',
          [
            '情形 ① 两个无关基类都有 `show()`：必须用 ==类名作用域限定符 `obj.A::show()`== 消除二义性。',
            '情形 ② ==菱形继承（A → B/C → D）==：`D` 里会有两份 `A`！解法：让 `B` 和 `C` 采用 ==虚继承 `virtual public A`==，使 `D` 只共享唯一一份虚基类 `A`！'
          ],
          {
            title: 'diamond_virtual.cpp（virtual 虚继承解决菱形二义性）',
            code: String.raw`#include <iostream>
struct Device  { int id = 42; };
struct Printer : virtual public Device {}; // 虚继承
struct Scanner : virtual public Device {}; // 虚继承
struct AllInOne : public Printer, public Scanner {};

int main() {
    AllInOne aio;
    std::cout << "共享唯一 Device::id = " << aio.id << "\n"; // 无二义性！
    return 0;
}`,
            output: `共享唯一 Device::id = 42`
          },
          [
            ['关键细节', '菱形虚继承下谁来初始化虚基类 `Device`？', '由==最底层的最终派生类 `AllInOne`== 直接负责在初始化列表中调用虚基类构造函数（中间层 `Printer/Scanner` 对虚基类的构造调用会被自动忽略以免构造两次）。']
          ],
          [
            { q: '解决菱形继承（`A -> B, C -> D`）导致基类 `A` 数据冗余与二义性的机制是？', opts: ['私有继承', '在 `B`、`C` 继承 `A` 时使用 `virtual` 虚继承', '把 `A` 设为友元', '函数重载'], ans: 1, exp: '虚继承使最终派生类只保留一份共享的虚基类子对象。' },
            { q: '类 `C` 同时继承了都有 `print()` 的 `A` 和 `B`，明确调用 `A` 中版本应写？', opts: ['`c.print();`', '`c.A::print();`', '`A.c.print();`', '`c->A.print();`'], ans: 1, exp: '通过作用域解析符 `基类名::成员名` 精确消除二义性。' }
          ]
        ),
        T('t11-3-5', '11.3.5', '同名覆盖问题',
          '派生类定义了与基类同名的成员（变量或函数）时，派生类名字会隐藏（遮蔽）基类的同名成员。',
          [
            '==名字隐藏（Name Hiding）规则==：只要派生类定义了与基类 ==同名的非虚函数==（==哪怕参数列表不同！==），基类所有同名重载函数在派生类中都会被整体隐藏！',
            '想要访问被隐藏的基类成员，需加限定 ==`Base::func()`==，或在派生类内写 `using Base::func;` 将基类重载重新引入。'
          ],
          {
            title: 'name_hiding.cpp（同名隐藏与 Base:: 显式调用）',
            code: String.raw`#include <iostream>
struct Base {
    int x = 10;
    void show() const { std::cout << "Base::show x=" << x << "\n"; }
};
struct Sub : Base {
    int x = 99; // 隐藏基类 x
    void show() const { std::cout << "Sub::show x=" << x << "\n"; }
};
int main() {
    Sub s;
    s.show();        // 默认调派生类版本
    s.Base::show();  // 显式穿透访问被隐藏的基类版本
    return 0;
}`,
            output: `Sub::show x=99
Base::show x=10`
          },
          [
            ['核心区别', '隐藏（Hiding）vs 重写（Override）', '普通函数同名即==隐藏==（静态绑定，不看参数表）；只有基类标了 ==`virtual`== 且签名完全一致的才叫==重写（多态动态绑定）==！']
          ],
          [
            { q: '基类有 `void f(int);`，派生类写了 `void f();`，则 `Sub s; s.f(5);` 会？', opts: ['自动调用基类 `f(int)`', '编译报错（基类 `f(int)` 被派生类同名 `f()` 隐藏）', '调用派生类 `f()`', '构成重载正常编译'], ans: 1, exp: 'C++ 不跨类自动重载，派生类同名函数会隐藏基类所有同名函数。' },
            { q: '要在派生类中把被隐藏的基类同名重载函数重新暴露出来，可在派生类里写？', opts: ['`using Base::f;`', '`friend Base::f;`', '`inline Base::f;`', '`static Base::f;`'], ans: 0, exp: '`using Base::f;` 可把基类全部名为 `f` 的重载引入派生类作用域。' }
          ]
        )
      ])
    ]
  });

  // ==================== 第12章 多态 ====================
  registerChapter({
    id: 'ch12',
    title: '第12章 多态',
    desc: '编译期多态（函数与运算符重载）、静态联编、动态联编、虚函数表、虚析构与抽象类。',
    sections: [
      L('t12-1', '12.1', '函数重载',
        '同一接口名根据参数类型/个数执行不同实现，属于编译期确定的静态多态。',
        [
          '多态分为两大类：==编译时多态（静态多态）==（函数重载、运算符重载、模板）与 ==运行时多态（动态多态）==（虚函数 + 继承）。',
          '函数重载在编译阶段通过实参列表直接决议目标函数，==零运行期额外开销==。'
        ],
        {
          title: 'poly_overload.cpp（静态多态：同名 print 处理不同类型）',
          code: String.raw`#include <iostream>
#include <string>
void print(int x)                { std::cout << "[整数] " << x << "\n"; }
void print(const std::string& s) { std::cout << "[文本] " << s << "\n"; }

int main() {
    print(2026);
    print(std::string("Static Polymorphism"));
    return 0;
}`,
          output: `[整数] 2026
[文本] Static Polymorphism`
        },
        [
          ['核心区别', '静态多态 vs 动态多态', '静态多态在==编译期==就确定调用哪个函数（快）；动态多态靠 `virtual` 在==运行期==根据指针指向的实际对象类型决定调用哪个版本（灵活）！']
        ],
        [
          { q: '函数重载和模板属于哪种多态？', opts: ['运行期动态多态', '编译期静态多态', '操作系统多态', '不属于多态'], ans: 1, exp: '二者都在编译期完成函数匹配与代码生成，称为静态多态。' },
          { q: '在 C++ 中实现“同一个调用语句在运行时按对象实际类型执行不同版本”依靠的是？', opts: ['宏定义', '继承 + 虚函数 + 基类指针/引用', '全局变量', '`switch`'], ans: 1, exp: '动态多态三要素缺一不可：继承、虚函数重写、基类指针或引用调用。' }
        ]
      ),

      S('s12-2', '12.2', '运算符重载', [
        T('t12-2-1', '12.2.1', '运算符重载概念',
          '重新赋予已有运算符（如 `+`、`==`、`<<`）操作自定义类对象的能力，本质是特殊函数 `operator@`。',
          [
            '规则铁律：==不能发明新符号、不能改变操作数个数、不能改变优先级与结合性==。',
            '期末必背 ==5 个绝对不能重载的运算符==：`::`（作用域）、`.`（点成员）、`.*`（成员指针）、`?:`（三目条件）、`sizeof`。'
          ],
          {
            title: 'op_concept.cpp（a + b 底层等价于 a.operator+(b)）',
            code: String.raw`#include <iostream>
struct Vec2 {
    int x, y;
    Vec2 operator+(const Vec2& r) const { return {x + r.x, y + r.y}; }
};
int main() {
    Vec2 a{1, 2}, b{3, 4};
    Vec2 c = a + b; // 等价于 a.operator+(b)
    std::cout << "(" << c.x << ", " << c.y << ")\n";
    return 0;
}`,
            output: `(4, 6)`
          },
          [
            ['语法底线', '至少有一个操作数是自定义类/枚举类型', '你不能修改两个内置 `int` 相加的含义（`1 + 1` 永远是 `2`）。']
          ],
          [
            { q: '以下哪一个运算符在 C++ 中**不能**被重载？', opts: ['`+`', '`[]`', '`sizeof`', '`<<`'], ans: 2, exp: '5 个不可重载运算符：`::`、`.`、`.*`、`?:`、`sizeof`。' },
            { q: '重载运算符之后，原运算符的优先级和结合性会？', opts: ['可以自由修改', '保持与原语言规定完全一致，不可改变', '全部变为最低', '变为右结合'], ans: 1, exp: '运算符重载只定义新类型的操作逻辑，绝不改变优先级、结合性与目数。' }
          ]
        ),
        T('t12-2-2', '12.2.2', '运算符重载的两种方式',
          '运算符可重载为「类成员函数」或「非成员（常为友元）函数」，核心差别在于左操作数。',
          [
            '==成员函数重载==：左侧操作数隐式固定为 `*this`，因此形参比实际操作数 ==少 1 个==（二元写 1 个参数，一元写 0 个参数）。',
            '==非成员/友元重载==：所有操作数都显式写在参数表（二元写 2 个参数）；==当左操作数不是本类对象时（如 `cout << obj` 或 `5 + obj`）必须用非成员重载==！'
          ],
          {
            title: 'op_two_ways.cpp（友元非成员支持 10 + obj 与 cout << obj）',
            code: String.raw`#include <iostream>
class Num {
    int v_;
public:
    Num(int v = 0) : v_(v) {}
    friend Num operator+(const Num& a, const Num& b) { return Num(a.v_ + b.v_); }
    friend std::ostream& operator<<(std::ostream& os, const Num& n) {
        return os << n.v_;
    }
};
int main() {
    Num a(7);
    std::cout << "10 + a = " << (10 + a) << "\n"; // 左侧 10 自动转为 Num(10)！
    return 0;
}`,
            output: `10 + a = 17`
          },
          [
            ['强制规定', '哪 4 个运算符**必须**作为成员函数重载？', '==`=`（赋值）、`[]`（下标）、`()`（函数调用）、`->`（指针成员）== 语法强制只能重载为成员函数！']
          ],
          [
            { q: '重载流输出运算符 `<<` 支持 `cout << obj`，它**必须**重载为？', opts: ['类的普通成员函数', '非成员函数（常声明为友元）', '静态成员函数', '虚函数'], ans: 1, exp: '`<<` 左操作数是 `std::ostream` 而非你的类，故必须为非成员函数。' },
            { q: '若把二元运算符 `+` 重载为类 `A` 的成员函数，它的形参个数应为？', opts: ['0 个', '1 个（左操作数是隐式 `*this`）', '2 个', '3 个'], ans: 1, exp: '成员函数自带 `*this` 充当左操作数，故只需显式写 1 个右操作数形参。' }
          ]
        ),
        T('t12-2-3', '12.2.3', '赋值运算符和复合赋值运算符重载',
          '处理含动态内存类的 `a = b` 必须防自赋值、释放旧内存并深拷贝，返回 `*this` 支持连等。',
          [
            '标准签名：==`T& operator=(const T& rhs)`==，返回 `*this` 引用以支持 `a = b = c;`。',
            '手写赋值三步骤：① ==检测自赋值 `if (this == &rhs) return *this;`== → ② 释放旧堆内存并深拷贝新内存 → ③ `return *this;`。',
            '复合赋值 `+=` 直接修改当前对象并返回 `*this` 引用，且普通 `+` 常通过复用 `+=` 来实现！'
          ],
          {
            title: 'op_assign.cpp（带自赋值检查的赋值与 += 重载）',
            code: String.raw`#include <iostream>
class Box {
    int* p_;
public:
    explicit Box(int v = 0) : p_(new int(v)) {}
    ~Box() { delete p_; }
    Box& operator=(const Box& rhs) {
        if (this == &rhs) return *this; // 1. 防止自赋值把自己删了！
        *p_ = *rhs.p_;                  // 2. 拷贝内容（或重分配）
        return *this;                   // 3. 返回引用支持连等
    }
    Box& operator+=(int d) { *p_ += d; return *this; }
    int val() const { return *p_; }
};
int main() {
    Box a(10), b(20);
    a = b; a = a; a += 5;
    std::cout << "a=" << a.val() << ", b=" << b.val() << "\n";
    return 0;
}`,
            output: `a=25, b=20`
          },
          [
            ['为什么防自赋值', '如果不检查 `this == &rhs` 会发生什么？', '执行 `s = s;` 时若先 `delete[] data_` 再从 `rhs.data_` 拷贝，就等于先删了自己再读悬空垃圾内存，直接崩溃！']
          ],
          [
            { q: '重载拷贝赋值运算符 `operator=` 返回类型推荐写 `T&` 的目的是？', opts: ['语法强制不能写别的', '避免拷贝并支持 `a = b = c;` 链式连续赋值', '防止被继承', '让对象变常量'], ans: 1, exp: '返回 `*this` 引用符合内置 `int` 连续赋值的行为且零拷贝。' },
            { q: '含裸指针的类重载 `operator=` 时，函数开头最重要的一句防御代码是？', opts: ['`delete this;`', '`if (this == &rhs) return *this;`', '`return rhs;`', '`p_ = nullptr;`'], ans: 1, exp: '自赋值检查可避免 `a = a` 时先释放自身内存导致数据毁灭。' }
          ]
        ),
        T('t12-2-4', '12.2.4', '其他运算符重载',
          '掌握最常考的前置/后置 `++` 哑元区分、下标 `[]`、比较 `==` 与流 `<<` / `>>` 重载。',
          [
            '==前置 `++x`==：`T& operator++()`（无参，先加再返回 `*this` 引用）。',
            '==后置 `x++`==：`T operator++(int)`（带无名哑元 `int` 作区分标志，先保存旧值副本再自增，==按值返回旧副本==！）。',
            '流运算符 `<<` / `>>` 返回 `ostream&` / `istream&` 以支持连续 `cout << a << b;`。'
          ],
          {
            title: 'op_inc.cpp（前置 ++ 与后置 ++(int) 标准重载模板）',
            code: String.raw`#include <iostream>
class Step {
    int n_;
public:
    explicit Step(int n = 0) : n_(n) {}
    Step& operator++()    { ++n_; return *this; }      // 前置：返回引用
    Step  operator++(int) { Step old = *this; ++n_; return old; } // 后置：返回值副本
    int get() const { return n_; }
};
int main() {
    Step s(5);
    Step old = s++;
    std::cout << "old=" << old.get() << ", 现s=" << s.get()
              << ", ++s=" << (++s).get() << "\n";
    return 0;
}`,
            output: `old=5, 现s=6, ++s=7`
          },
          [
            ['必考辨析', '后置 `operator++(int)` 里的 `int` 有什么用？', '它只是一个纯语法占位==哑元参数==，唯一作用就是让编译器通过函数签名把后置 `s++` 与无参前置 `++s` 区分开！']
          ],
          [
            { q: '重载类 `Counter` 的**后置**自增运算符 `c++`，正确函数声明是？', opts: ['`Counter& operator++();`', '`Counter operator++(int);`', '`void operator++(double);`', '`Counter operator++(Counter&);`'], ans: 1, exp: '后置 `++` 必须带一个 `int` 哑元参数，并按值返回自增前的旧副本。' },
            { q: '为什么重载 `operator<<` 必须返回 `std::ostream&` 引用而不是按值返回 `std::ostream`？', opts: ['为了加快编译', '流对象禁止拷贝，且返回引用才能支持 `cout << a << b;` 链式输出', '无所谓', '防止溢出'], ans: 1, exp: '`ostream` 拷贝构造已被删除，且链式调用依赖返回流本身的引用。' }
          ]
        ),
        T('t12-2-5', '12.2.5', '运算符重载综合举例',
          '高校期末最经典的完整综合案例：复数类 `Complex` 重载 `+`、`+=`、`==` 与 `<<`。',
          [
            '设计套路：先写成员 `+=`，再用非成员友元 `+` 复用 `+=`；写 `==` 后 `!=` 直接返回 `!(a == b)`；写友元 `<<` 美化输出。'
          ],
          {
            title: 'complex_full.cpp（完整复数类运算符重载范本）',
            code: String.raw`#include <iostream>
class Complex {
    double re_, im_;
public:
    Complex(double r = 0, double i = 0) : re_(r), im_(i) {}
    Complex& operator+=(const Complex& r) { re_ += r.re_; im_ += r.im_; return *this; }
    friend Complex operator+(Complex a, const Complex& b) { return a += b; }
    friend bool operator==(const Complex& a, const Complex& b) {
        return a.re_ == b.re_ && a.im_ == b.im_;
    }
    friend std::ostream& operator<<(std::ostream& os, const Complex& c) {
        return os << c.re_ << (c.im_ >= 0 ? "+" : "") << c.im_ << "i";
    }
};
int main() {
    Complex c1(1, 2), c2(3, -5);
    std::cout << c1 << " + " << c2 << " = " << (c1 + c2) << "\n";
    return 0;
}`,
            output: `1+2i + 3-5i = 4-3i`
          },
          [
            ['规范设计', '用 `+=` 实现 `+` 的好处', '只需维护一份加法核心逻辑，避免代码重复且天然支持 `5.0 + c1` 的对称隐式转换！']
          ],
          [
            { q: '若已将 `operator+` 定义为 `Complex` 的友元非成员函数，则 `2.5 + c1` 能编译通过的原因是？', opts: ['`double` 支持复数', '左操作数 `2.5` 利用单参构造隐式转换为 `Complex(2.5, 0)`', '忽略了 `2.5`', '编译不能通过'], ans: 1, exp: '非成员重载允许对左右两个操作数同等应用隐式类型转换。' },
            { q: '重载 `operator<<` 输出复数 `(1+2i)` 后若想紧接着输出 `endl`，返回值应为？', opts: ['`void`', '`Complex`', '`std::ostream&`', '`bool`'], ans: 2, exp: '返回 `os` 流引用供后续 `<< endl` 继续使用。' }
          ]
        ),
        T('t12-2-6', '12.2.6', '运算符重载函数小结',
          '一张速查表牢记运算符重载的选型规则、必为成员清单与禁止重载清单。',
          [
            {
              table: {
                headers: ['类别', '运算符', '选型结论'],
                rows: [
                  ['禁止重载', '`::` `.` `.*` `?:` `sizeof`', '==绝对不能重载=='],
                  ['必为成员', '`=` `[]` `()` `->`', '==只能写成类成员函数=='],
                  ['推荐成员', '`+=` `-=` 前/后置 `++` `--`', '直接修改 `*this` 状态'],
                  ['推荐友元/非成员', '`<<` `>>` `+` `-` `==` `<`', '支持对称转换或左操作数为 `ostream`']
                ]
              }
            }
          ],
          {
            title: 'op_summary.cpp（成员 [] 与友元 << 协作）',
            code: String.raw`#include <iostream>
class TinyArr {
    int d_[3] = {10, 20, 30};
public:
    int& operator[](int i) { return d_[i]; } // [] 必须为成员函数
    friend std::ostream& operator<<(std::ostream& os, const TinyArr& a) {
        return os << "[" << a.d_[0] << "," << a.d_[1] << "," << a.d_[2] << "]";
    }
};
int main() {
    TinyArr arr; arr[1] = 99;
    std::cout << arr << "\n";
    return 0;
}`,
            output: `[10,99,30]`
          },
          [
            ['避坑总览', '重载运算符要符合直觉', '不要把 `+` 重载成做减法，也不要改变用户对运算符的常规认知！']
          ],
          [
            { q: '下列全部**必须**作为类成员函数重载的一组运算符是？', opts: ['`+`, `-`, `*`, `/`', '`=`, `[]`, `()`, `->`', '`<<`, `>>`, `==`, `!=`', '`++`, `--`, `!`, `~`'], ans: 1, exp: 'C++ 标准硬性规定 `=`、`[]`、`()`、`->` 只能作为非静态成员函数重载。' },
            { q: '重载下标运算符 `operator[]` 返回 `int&` 而不是 `int` 的主要原因是？', opts: ['只能返回引用', '允许 `arr[1] = 99;` 出现在等号左边被修改', '节省栈空间', '支持取地址'], ans: 1, exp: '返回元素引用使 `arr[i]` 成为可修改左值，既可读又可写。' }
          ]
        )
      ]),

      S('s12-3', '12.3', '静态联编', [
        T('t12-3-1', '12.3.1', '对象的赋值兼容和类型转换',
          '公有继承下，任何需要基类的地方都可以直接用派生类对象替代（向上转型）。',
          [
            '三大合法向上转型：① 派生类对象赋给基类对象（发生 ==对象切片 Object Slicing==，切掉子类新增部分）；② ==基类指针指向派生类对象== `Base* p = &d;`；③ ==基类引用绑定派生类对象== `Base& r = d;`。',
            '反过来，==不能直接把基类对象或基类指针隐式赋给派生类==！'
          ],
          {
            title: 'upcast.cpp（基类指针/引用绑定派生类对象）',
            code: String.raw`#include <iostream>
struct Base { int a = 1; };
struct Derived : public Base { int b = 2; };

int main() {
    Derived d;
    Base* p = &d; // 合法：向上转型，零切片
    Base& r = d;  // 合法：基类引用绑定派生类
    std::cout << "通过基类指针/引用访基类成员: " << p->a << ", " << r.a << "\n";
    return 0;
}`,
            output: `通过基类指针/引用访基类成员: 1, 1`
          },
          [
            ['避坑注意', '按值传基类会触发对象切片', '`void f(Base b)` 传入 `Derived` 会切掉派生类独有数据与多态身份；务必写成 ==`void f(const Base& b)`==！']
          ],
          [
            { q: '设 `Derived` 公有继承自 `Base`，以下语句**合法**的是？', opts: ['`Derived* pd = new Base();`', '`Base* pb = new Derived();`', '`Derived d = Base();`', '`Derived& rd = Base();`'], ans: 1, exp: '向上转型（基类指针指派生类）合法安全；向下隐式转型禁止。' },
            { q: '把派生类对象直接按值赋给基类对象 `Base b = derived;` 会发生？', opts: ['编译报错', '对象切片，仅复制基类子对象部分', '自动变成多态', '内存泄漏'], ans: 1, exp: '按值拷贝只保留基类部分，丢弃派生类新增成员，称为对象切片。' }
          ]
        ),
        T('t12-3-2', '12.3.2', '普通函数的静态联编',
          '编译和链接阶段就把函数调用直接绑定到固定的代码段地址，称为静态联编（早绑定）。',
          [
            '普通全局函数与重载函数的调用地址在 ==编译期就已彻底写死==，运行期直接跳转，效率最高。'
          ],
          {
            title: 'static_bind_fn.cpp（编译期决定目标函数地址）',
            code: String.raw`#include <iostream>
void greet(int n)    { std::cout << "Hi #" << n << "\n"; }
void greet(double x) { std::cout << "Hi " << x << "\n"; }
int main() {
    greet(3);   // 编译期即静态绑定到 greet(int)
    greet(3.5); // 编译期即静态绑定到 greet(double)
    return 0;
}`,
            output: `Hi #3
Hi 3.5`
          },
          [
            ['术语对应', '静态联编（早绑定）vs 动态联编（晚绑定）', '==静态联编==在编译期绑定，看指针/引用的**声明静态类型**；==动态联编==在运行期查虚表绑定，看实际指向对象的**真实动态类型**！']
          ],
          [
            { q: '静态联编（早绑定）确定具体调用函数地址的时机是？', opts: ['程序编译/链接阶段', '程序运行到该语句瞬间', '用户输入数据时', '内存释放时'], ans: 0, exp: '静态联编在编译链接期就完全固化了函数调用目标。' },
            { q: '下列哪项属于静态联编？', opts: ['普通函数重载调用', '通过基类指针调用虚函数', '纯虚函数多态分派', '动态类型识别'], ans: 0, exp: '普通函数与重载都在编译期决议，属于静态联编。' }
          ]
        ),
        T('t12-3-3', '12.3.3', '类成员函数的静态联编',
          '未加 `virtual` 的普通成员函数走静态联编：通过基类指针调用时永远只调基类版本！',
          [
            '即使 `Base* p = new Derived();` 实际指着子类对象，只要 `show()` ==不是虚函数==，`p->show()` 依然按 `p` 的声明类型 `Base*` ==静态调用 `Base::show()`==！'
          ],
          {
            title: 'static_bind_member.cpp（非虚函数静态联编现象）',
            code: String.raw`#include <iostream>
struct Base    { void show() const { std::cout << "Base::show\n"; } };
struct Derived : Base { void show() const { std::cout << "Derived::show\n"; } };

int main() {
    Derived d;
    Base* p = &d;
    p->show(); // 无 virtual -> 静态联编，只看 p 是 Base*，调用 Base::show！
    return 0;
}`,
            output: `Base::show`
          },
          [
            ['期末必考对比', '加不加 `virtual` 差在哪？', '同样一句 `p->show();`，==不加 `virtual` 输出 `Base`==（静态联编）；==加上 `virtual` 输出 `Derived`==（动态联编）！']
          ],
          [
            { q: '若 `Base::f()` **没有**写 `virtual`，`Derived` 定义了同名 `f()`，则 `Base* p = new Derived(); p->f();` 调用？', opts: ['`Derived::f()`', '`Base::f()`', '两个都调', '编译报错'], ans: 1, exp: '非虚函数采用静态联编，编译期只根据指针声明类型 `Base*` 绑定到 `Base::f()`。' },
            { q: '想让 `Base* p = new Derived(); p->f();` 调用到派生类 `Derived::f()`，关键修改是？', opts: ['把 `f` 设为 `static`', '在基类 `f()` 前加上 `virtual`', '把 `p` 改成 `const`', '改用私有继承'], ans: 1, exp: '在基类声明虚函数即可开启动态联编。' }
          ]
        )
      ]),

      S('s12-4', '12.4', '动态联编和虚函数', [
        T('t12-4-1', '12.4.1', '虚函数的定义和使用',
          '在基类成员函数前加 `virtual`，程序在运行时通过虚函数表（vtable）自动派发到实际子类的重写版本！',
          [
            '动态多态三条件：① ==公有继承==；② 基类声明 ==`virtual`== 且派生类用完全一致签名重写（建议尾部加 ==`override`== 校验！）；③ 通过 ==基类指针或基类引用== 调用。',
            '底层原理：含虚函数的类在编译期建一张 ==虚函数表（vtable）==，每个对象头部隐含一个 8B ==虚表指针（vptr）==，运行期查表跳转！'
          ],
          {
            title: 'virtual_fn.cpp（虚函数 + override 实现运行期多态）',
            code: String.raw`#include <iostream>
struct Animal {
    virtual void speak() const { std::cout << "...\n"; }
    virtual ~Animal() = default;
};
struct Cat : Animal {
    void speak() const override { std::cout << "喵喵!\n"; }
};
struct Dog : Animal {
    void speak() const override { std::cout << "汪汪!\n"; }
};
void makeSound(const Animal& a) { a.speak(); } // 统一接口，动态派发！

int main() {
    Cat c; Dog d;
    makeSound(c); makeSound(d);
    return 0;
}`,
            output: `喵喵!
汪汪!`
          },
          [
            ['三大禁区', '哪些函数**不能**声明为 `virtual`？', '==① 构造函数==（对象还没建好没有 `vptr`）；==② `static` 静态成员函数==（无 `this` 指针）；==③ 普通全局函数和友元函数==！']
          ],
          [
            { q: 'C++11 中派生类重写基类虚函数时在尾部加上 `override` 关键字的好处是？', opts: ['加快运行速度 2 倍', '若函数名或参数/`const` 写错未能真正重写，编译器立刻报错提醒', '自动把基类函数变成虚函数', '可以省略分号'], ans: 1, exp: '`override` 让编译器严格核对签名一致性，防止重写变隐藏。' },
            { q: '以下哪种成员函数不能声明为虚函数？', opts: ['析构函数', '普通成员函数', '构造函数', '常成员函数'], ans: 2, exp: '构造函数执行时对象的 `vptr` 尚未就绪，不能是虚函数。' }
          ],
          [
            {
              tag: '多态实战',
              title: 'poly_shapes.cpp（基类指针数组统一驱动多图形计算总面积）',
              desc: '用同一个 `Shape*` 数组存放 `Circle` 和 `Rect`，通过虚函数在运行期自动分派并借助虚析构完整释放。',
              code: String.raw`#include <iostream>
class Shape {
public:
    virtual double area() const = 0;
    virtual const char* kind() const = 0;
    virtual ~Shape() = default;
};
class Circle : public Shape {
    double r_;
public:
    explicit Circle(double r) : r_(r) {}
    double area() const override { return 3.14159 * r_ * r_; }
    const char* kind() const override { return "Circle"; }
};
class Rect : public Shape {
    double w_, h_;
public:
    Rect(double w, double h) : w_(w), h_(h) {}
    double area() const override { return w_ * h_; }
    const char* kind() const override { return "Rect"; }
};
int main() {
    Shape* list[2] = { new Circle(2.0), new Rect(3.0, 4.0) };
    double total = 0;
    for (Shape* s : list) {
        std::cout << s->kind() << " 面积 = " << s->area() << "\n";
        total += s->area();
        delete s; // 虚析构保证完整释放子类
    }
    std::cout << "总面积 = " << total << "\n";
    return 0;
}`,
              output: `Circle 面积 = 12.5664
Rect 面积 = 12
总面积 = 24.5664`
            }
          ]
        ),
        T('t12-4-2', '12.4.2', '虚析构函数',
          '当通过基类指针 `delete` 一个派生类堆对象时，基类析构函数必须是 `virtual` 才能完整释放派生类资源！',
          [
            '如果 `~Base()` 不是虚函数，执行 `Base* p = new Derived(); delete p;` 时 ==只会调用 `~Base()`，彻底跳过 `~Derived()`==，引发内存泄漏！',
            'C++ 工程铁律：==凡是设计用于多态继承的基类，析构函数必须声明为 `virtual ~Base() = default;`==！'
          ],
          {
            title: 'virtual_dtor.cpp（虚析构确保先析构子类再析构基类）',
            code: String.raw`#include <iostream>
struct Base {
    virtual ~Base() { std::cout << "  [~Base]\n"; } // 必须 virtual！
};
struct Derived : Base {
    ~Derived() override { std::cout << "  [~Derived 释放子类资源]\n"; }
};
int main() {
    Base* p = new Derived();
    delete p; // 经虚表先调 ~Derived，再自动调 ~Base！
    return 0;
}`,
            output: `  [~Derived 释放子类资源]
  [~Base]`
          },
          [
            ['传递性', '基类析构写了 `virtual`，派生类析构自动也是虚析构', '只要基类析构标了 `virtual`，所有派生类析构天然是虚析构（仍建议写 `override` 清晰表达）。']
          ],
          [
            { q: '将多态基类的析构函数声明为虚函数（`virtual ~Base()`）的根本目的是？', opts: ['让析构函数可以被重载', '确保通过基类指针 `delete` 派生类对象时能正确调用派生类析构函数', '加快对象创建速度', '禁止创建派生类'], ans: 1, exp: '虚析构触发动态联编，防止只析构基类而泄漏派生类动态资源。' },
            { q: '如果基类析构函数没有写 `virtual`，执行 `Base* p = new Derived(); delete p;` 会？', opts: ['先调 `~Derived` 再调 `~Base`', '只调 `~Base`，跳过 `~Derived`（资源泄漏/未定义行为）', '两者都不调', '编译报错'], ans: 1, exp: '非虚析构走静态联编，只看 `p` 的类型 `Base*`，跳过派生类析构。' }
          ]
        ),
        T('t12-4-3', '12.4.3', '纯虚函数和抽象类',
          '用 `= 0` 声明只定接口不写实现的纯虚函数，包含纯虚函数的类成为抽象类，专用于制定统一规范！',
          [
            '纯虚函数语法：==`virtual double area() const = 0;`==。',
            '含至少一个纯虚函数的类称为 ==抽象类==：**不能直接实例化对象**（`Shape s;` 报错），但 ==可以定义抽象类的指针和引用==（`Shape* p = new Circle();`）来实现多态！',
            '派生类必须重写基类的 ==全部纯虚函数== 才能实例化，否则派生类自己也仍是抽象类！'
          ],
          {
            title: 'abstract_class.cpp（抽象基类 Shape 与派生类实现）',
            code: String.raw`#include <iostream>
class Shape { // 抽象类：不能直接 Shape s;
public:
    virtual double area() const = 0; // 纯虚函数
    virtual ~Shape() = default;
};
class Rect : public Shape {
    double w_, h_;
public:
    Rect(double w, double h) : w_(w), h_(h) {}
    double area() const override { return w_ * h_; }
};
int main() {
    Shape* p = new Rect(3, 5); // 抽象类指针指向具体子类对象
    std::cout << "矩形面积 = " << p->area() << "\n";
    delete p;
    return 0;
}`,
            output: `矩形面积 = 15`
          },
          [
            ['极易考错', '抽象类能做函数形参类型吗？', '==不能按值传参 `void f(Shape s)`==（不能造对象！），但==完全可以按指针 `Shape*` 或引用 `const Shape&` 做形参==！']
          ],
          [
            { q: '包含纯虚函数的抽象类，下列哪种写法是**合法**的？', opts: ['`Shape s;`', '`Shape arr[5];`', '`Shape* p = new Rect(2, 3);`', '`void f(Shape s);`'], ans: 2, exp: '抽象类不可直接创建对象或对象数组，但完全可以定义指向其子类的指针或引用。' },
            { q: '声明纯虚函数的标准语法是在虚函数声明末尾加上？', opts: ['`= nullptr`', '`= 0`', '`= default`', '`= delete`'], ans: 1, exp: '尾部 `= 0` 是 C++ 规定的纯虚函数标记。' }
          ]
        )
      ])
    ]
  });

  // ==================== 第13章 模板 ====================
  registerChapter({
    id: 'ch13',
    title: '第13章 模板',
    desc: '泛型编程基石：函数模板、重载特化、可变参数模板、类模板与非类型模板参数。',
    sections: [
      S('s13-1', '13.1', '函数模板', [
        T('t13-1-1', '13.1.1', '函数模板的定义和使用',
          '把数据类型也参数化，写一套通用逻辑自动适配 `int`、`double`、`string` 等所有类型！',
          [
            '语法：==`template <typename T> T myMax(const T& a, const T& b) { return a > b ? a : b; }`==（`typename` 与 `class` 等价）。',
            '本质：模板本身不直接生成机器码，而是在调用处由编译器 ==按实参类型自动实例化== 出具体函数！',
            '注意：单类型模板推导 ==不做常规隐式类型转换==，`myMax(1, 2.5)` 会冲突报错，需显式指定 ==`myMax<double>(1, 2.5)`==。'
          ],
          {
            title: 'fn_template.cpp（隐式推导与显式指定类型实例化）',
            code: String.raw`#include <iostream>
#include <string>
template <typename T>
T myMax(const T& a, const T& b) {
    return (a > b) ? a : b;
}
int main() {
    std::cout << myMax(3, 9) << " | " << myMax<double>(3, 4.5)
              << " | " << myMax(std::string("cat"), std::string("dog")) << "\n";
    return 0;
}`,
            output: `9 | 4.5 | dog`
          },
          [
            ['工程规范', '模板通常必须把完整定义写在 `.h` 头文件里', '因为编译器需要在每个调用点看到完整模板源码才能按需实例化生成机器码。']
          ],
          [
            { q: '对于 `template <typename T> T add(T a, T b);`，调用 `add(1, 2.5)` 会？', opts: ['自动转成 `double` 得 `3.5`', '编译报错（`T` 同时推导为 `int` 和 `double` 冲突）', '自动截断得 `3`', '运行崩溃'], ans: 1, exp: '模板实参自动推导阶段不允许隐式算术转换，须显式写 `add<double>(1, 2.5)`。' },
            { q: '模板头 `template <class T>` 中的 `class` 与 `typename` 有何区别？', opts: ['`class` 只能传类类型', '两者完全等价，均可用于内置类型与类类型', '`typename` 不能用于函数模板', '运行效率不同'], ans: 1, exp: '在声明类型模板参数时 `typename` 和 `class` 语义完全一致。' }
          ]
        ),
        T('t13-1-2', '13.1.2', '函数模板和重载',
          '函数模板既可以与普通非模板函数重载，也可以多个函数模板之间按参数个数重载。',
          [
            '重载匹配黄金规则：① 如果 ==普通函数与函数模板同样精确匹配==，==优先调用普通函数==！② 如果模板能提供更精确匹配（无需类型转换），则选模板；③ 用空尖括号 ==`f<>(x)`== 可强制选模板！'
          ],
          {
            title: 'fn_tpl_overload.cpp（普通函数与模板匹配优先级实测）',
            code: String.raw`#include <iostream>
void show(int x) { std::cout << "[普通 int] " << x << "\n"; }
template <typename T>
void show(T x)   { std::cout << "[模板 T]   " << x << "\n"; }

int main() {
    show(42);     // 普通函数优先
    show(3.14);   // 模板精确匹配 double，优于转 int
    show<>(42);   // 空 <> 强制调模板版！
    return 0;
}`,
            output: `[普通 int] 42
[模板 T]   3.14
[模板 T]   42`
          },
          [
            ['特殊语法', '空尖括号 `show<>(42)` 的含义', '当普通函数与模板撞车而你偏要调用模板版本时，加上 `<>` 明确告诉编译器只从模板候选中匹配。']
          ],
          [
            { q: '同时存在普通函数 `void f(int)` 和模板 `template<class T> void f(T)`，调用 `f(10)` 命中？', opts: ['普通函数 `f(int)`', '函数模板 `f<int>`', '二义性报错', '随机选择'], ans: 0, exp: '同等精确匹配时，非模板普通函数优先级高于函数模板。' },
            { q: '接上题，调用 `f(2.5)` 时会命中哪一个？', opts: ['普通函数 `f(int)`（截断为 2）', '函数模板 `f<double>`（精确匹配）', '编译报错', '都不匹配'], ans: 1, exp: '模板能直接精确匹配 `double`，无需截断转换，因此胜出。' }
          ]
        ),
        T('t13-1-3', '13.1.3', '函数模板特化',
          '为某个特殊类型（如 `const char*` 比较字符串内容而非指针地址）提供专属定制版本。',
          [
            '全特化语法：==`template <> 返回类型 函数名<特化类型>(形参)`==。',
            '牢记规则：==函数模板只支持全特化，不支持偏特化==（日常更常用普通函数重载替代函数模板特化，避免匹配顺序陷阱）。'
          ],
          {
            title: 'fn_tpl_spec.cpp（为 const char* 定制全特化比较内容）',
            code: String.raw`#include <cstring>
#include <iostream>
template <typename T>
bool isEqual(T a, T b) { return a == b; }

// 全特化：针对 C 风格字符串改用 strcmp 比较内容而非地址！
template <>
bool isEqual<const char*>(const char* a, const char* b) {
    return std::strcmp(a, b) == 0;
}
int main() {
    char s1[] = "cpp", s2[] = "cpp";
    std::cout << std::boolalpha << isEqual(10, 10) << " | "
              << isEqual<const char*>(s1, s2) << "\n";
    return 0;
}`,
            output: `true | true`
          },
          [
            ['特化位置', '特化必须写在主模板之后', '全特化依赖主模板存在，且必须保证签名与主模板严格一致。']
          ],
          [
            { q: '函数模板全特化的头部固定写作？', opts: ['`template <typename>`', '`template <>`', '`specialize <>`', '`override <>`'], ans: 1, exp: '全特化时所有模板参数均已固定，尖括号为空即 `template <>`。' },
            { q: '关于模板偏特化，C++ 语言规定？', opts: ['函数模板和类模板都能偏特化', '类模板可以偏特化，函数模板不能偏特化', '两者都不能偏特化', '仅函数模板能偏特化'], ans: 1, exp: 'C++ 只允许类模板偏特化；函数模板需求可通过重载实现。' }
          ]
        ),
        T('t13-1-4', '13.1.4', '可变模板参数',
          'C++11 变参模板允许函数接收任意个数、任意类型的参数包（如 `sum(1, 2.5, 3)`）。',
          [
            '语法：==`template <typename... Args> void f(Args... args)`==（`...` 放在左为打包，放在右为解包展开）。',
            '两种展开手段：① 递归拆包（基准 0/1 参 + 首参 `first` 与剩余包 `rest...`）；② ==C++17 折叠表达式 `(args + ...)`== 一行搞定！'
          ],
          {
            title: 'variadic_tpl.cpp（C++17 折叠表达式与参数个数 sizeof...）',
            code: String.raw`#include <iostream>
template <typename... Args>
auto sumAll(Args... args) {
    std::cout << "收到参数个数 = " << sizeof...(args) << " -> ";
    return (0 + ... + args); // C++17 二元左折叠，空参也能安全返回 0！
}
int main() {
    std::cout << sumAll(1, 2.5, 3, 4.5) << "\n";
    std::cout << sumAll() << "\n";
    return 0;
}`,
            output: `收到参数个数 = 4 -> 11
收到参数个数 = 0 -> 0`
          },
          [
            ['特殊运算符', '`sizeof...(args)` 测参数包长度', '注意是 `sizeof` 后紧跟三个点 `...`，在编译期直接返回参数包里包含几个实参！']
          ],
          [
            { q: '在可变参数模板中获取参数包 `args` 包含的实参个数，应使用？', opts: ['`args.size()`', '`sizeof...(args)`', '`strlen(args)`', '`count(args)`'], ans: 1, exp: '`sizeof...(args)` 是 C++11 专门用于计算参数包大小的编译期运算符。' },
            { q: 'C++17 折叠表达式 `(0 + ... + args)` 相比一元折叠 `(args + ...)` 的优点是？', opts: ['运行更快', '即使传入 0 个实参也能合法编译并返回 0', '可以做除法', '不需要模板'], ans: 1, exp: '带初值的二元折叠可安全处理空参数包。' }
          ]
        ),
        T('t13-1-5', '13.1.5', '函数模板小结',
          '梳理函数模板的核心机制：蓝图实例化、推导防冲突、普通函数优先与现代变参技巧。',
          [
            '每个不同类型实例化（如 `f<int>` 和 `f<double>`）都是 ==完全独立的真实函数==，甚至拥有各自独立的 `static` 局部变量！',
            '速记口诀：==蓝图按需实例化，混型冲突显指定，普通精确优先走，变参折叠最简洁==。'
          ],
          {
            title: 'fn_tpl_summary.cpp（验证不同类型实例化拥有独立 static 变量）',
            code: String.raw`#include <iostream>
template <typename T>
int hitCount(T) {
    static int c = 0; // int 与 double 版本各自独立计数！
    return ++c;
}
int main() {
    std::cout << "int: " << hitCount(1) << ", " << hitCount(2) << "\n";
    std::cout << "double: " << hitCount(1.0) << "\n";
    return 0;
}`,
            output: `int: 1, 2
double: 1`
          },
          [
            ['常见误区', '模板不是“万能动态类型”', 'C++ 模板 100% 在==编译期==展开为静态强类型代码，运行期无额外类型判断开销！']
          ],
          [
            { q: '调用 `hitCount(1)` 两次后再调一次 `hitCount(1.0)`，第 3 次返回值是？', opts: ['`3`', '`1`', '`0`', '编译报错'], ans: 1, exp: '`hitCount<int>` 与 `hitCount<double>` 是两份独立实例化函数，各有自己的 `static int c`。' },
            { q: '函数模板发生代码生成（实例化）的时机是？', opts: ['程序运行期', '程序编译期', '写完源码保存时', '操作系统加载时'], ans: 1, exp: '模板实例化完全在编译阶段由编译器完成。' }
          ]
        )
      ]),

      S('s13-2', '13.2', '类模板', [
        T('t13-2-1', '13.2.1', '类模板的定义和使用',
          '为容器或数据结构参数化内部元素类型（如通用栈 `Stack<T>`、泛型二元组 `Pair<K, V>`）。',
          [
            '使用时一般需显式给出类型实参：==`Box<int> b(10);`==（C++17 起若构造函数含对应参数，也支持自动推导 `Box b(10);`）。',
            '类模板外定义成员函数必须重申模板头和完整类名：==`template <typename T> T Box<T>::get() const { ... }`==！'
          ],
          {
            title: 'class_tpl.cpp（通用数据盒类模板及类外成员定义）',
            code: String.raw`#include <iostream>
#include <string>
template <typename T>
class Box {
    T val_;
public:
    explicit Box(T v) : val_(std::move(v)) {}
    T get() const;
};
template <typename T>
T Box<T>::get() const { return val_; } // 类外实现必须写 Box<T>::

int main() {
    Box<int> bi(100);
    Box<std::string> bs("Template");
    std::cout << bi.get() << " | " << bs.get() << "\n";
    return 0;
}`,
            output: `100 | Template`
          },
          [
            ['按需实例化', '类模板未调用的成员函数不会报错', '实例化 `Box<std::string>` 时，编译器只会编译你实际用过的成员函数，没调用的函数暂不实例化。']
          ],
          [
            { q: '在类模板 `template<typename T> class Stack` 外部实现成员 `pop()`，头部正确写法是？', opts: ['`void Stack::pop()`', '`template<typename T> void Stack<T>::pop()`', '`void Stack<T>::pop()`', '`template<> void Stack::pop()`'], ans: 1, exp: '类外实现必须重新写 `template<typename T>` 且类名带 `<T>`。' },
            { q: '`Box<int>` 与 `Box<double>` 是同一个类吗？', opts: ['是同一个类', '是两个完全不同的独立类类型', '互为继承关系', '取决于值'], ans: 1, exp: '不同模板实参实例化出彼此完全独立的类类型。' }
          ]
        ),
        T('t13-2-2', '13.2.2', '非类型模板参数',
          '模板尖括号里不仅能传类型 `typename T`，还能直接传编译期整型常量（如固定数组大小 `N`）！',
          [
            '典型例子就是标准库 ==`std::array<int, 5>`==：把容量 `5` 作为编译期常量参数写进类型，直接在栈上零堆开销分配定长数组！',
            '要求：传入的非类型实参必须是 ==编译期常量表达式==（如数字字面量或 `constexpr` 变量），不能传普通运行期变量 `int n`！'
          ],
          {
            title: 'nontype_tpl.cpp（用非类型参数 N 打造定长栈数组类）',
            code: String.raw`#include <iostream>
template <typename T, std::size_t N>
class FixedBuf {
    T data_[N]{};
public:
    constexpr std::size_t size() const { return N; }
    T& operator[](std::size_t i) { return data_[i]; }
};
int main() {
    FixedBuf<int, 4> buf;
    buf[0] = 7; buf[3] = 9;
    std::cout << "容量=" << buf.size() << ", 首尾=" << buf[0] << "," << buf[3] << "\n";
    return 0;
}`,
            output: `容量=4, 首尾=7,9`
          },
          [
            ['常见报错', '把 `cin >> n;` 读入的 `n` 放进 `<int, n>`', '模板实例化发生在==编译期==，而 `cin >> n` 在==运行期==才有值，直接编译报错！动态长度请用 `std::vector<int>(n)`。']
          ],
          [
            { q: '对于 `template <typename T, int N> class Arr;` 与 `int n = 5;`，以下合法的是？', opts: ['`Arr<int, n> a;`', '`Arr<int, 5> a;`', '`Arr<int, 3.14> a;`（C++17 前）', '`Arr<5, int> a;`'], ans: 1, exp: '非类型模板参数必须是编译期常量（如 `5` 或 `constexpr int`），不能是普通变量 `n`。' },
            { q: '`std::array<int, 5>` 中的 `5` 属于？', opts: ['类型模板参数', '非类型模板参数', '默认函数实参', '运行时动态参数'], ans: 1, exp: '`5` 是传递给模板的编译期整型常量，即非类型模板参数。' }
          ]
        ),
        T('t13-2-3', '13.2.3', '类模板的特化',
          '类模板同时支持「全特化」和「偏特化」，可专门为指针或特定类型定制高效实现！',
          [
            '==全特化==：固定全部模板参数，如 `template <> class Printer<bool> { ... };`。',
            '==偏特化（部分特化）==：固定部分参数或限定结构形态（如专门匹配所有指针 ==`template <typename T> class Printer<T*>`==）！'
          ],
          {
            title: 'class_tpl_spec.cpp（类模板指针偏特化自动判空解引用）',
            code: String.raw`#include <iostream>
template <typename T>
struct Printer {
    static void show(const T& x) { std::cout << "[普通值] " << x << "\n"; }
};
// 偏特化：专门匹配所有指针类型 T*
template <typename T>
struct Printer<T*> {
    static void show(T* p) {
        if (p) std::cout << "[指针解引用] " << *p << "\n";
        else   std::cout << "[空指针]\n";
    }
};
int main() {
    int n = 88;
    Printer<int>::show(n);
    Printer<int*>::show(&n);
    return 0;
}`,
            output: `[普通值] 88
[指针解引用] 88`
          },
          [
            ['匹配顺序', '全特化 > 偏特化 > 主模板', '编译器永远优先选用“约束最具体”的那一个模板版本！']
          ],
          [
            { q: '对于 `template <typename T, typename U> class Pair`，写成 `template <typename T> class Pair<T, int>` 属于？', opts: ['全特化', '偏特化（部分特化）', '重载', '继承'], ans: 1, exp: '只固定了第 2 个参数为 `int`，仍保留类型参数 `T`，称为偏特化。' },
            { q: '当主模板、偏特化和全特化都能匹配某个具体类型时，编译器优先选择？', opts: ['主模板', '偏特化', '全特化', '报二义性'], ans: 2, exp: '按最特化优先原则：全特化最具体，最先命中。' }
          ]
        ),
        T('t13-2-4', '13.2.4', '类模板和友元',
          '为类模板重载友元 `operator<<` 时，最简洁不易踩链接坑的方式是直接写在类模板内部！',
          [
            '最推荐写法：直接在类模板体内部定义内联友元函数 `friend std::ostream& operator<<(std::ostream& os, const Box& b) { ... }`（每个实例化类自动配套生成一个专属友元，零链接报错！）。',
            '若写在类模板外，则须提前声明模板友元并在声明处带 `<>`，语法繁琐极易写错。'
          ],
          {
            title: 'tpl_friend.cpp（类模板内联友元重载 << 最佳实践）',
            code: String.raw`#include <iostream>
template <typename T>
class Wrap {
    T val_;
public:
    explicit Wrap(T v) : val_(v) {}
    friend std::ostream& operator<<(std::ostream& os, const Wrap& w) {
        return os << "Wrap(" << w.val_ << ")";
    }
};
int main() {
    std::cout << Wrap<int>(7) << " & " << Wrap<double>(3.14) << "\n";
    return 0;
}`,
            output: `Wrap(7) & Wrap(3.14)`
          },
          [
            ['踩坑提醒', '类模板友元别乱拆到类外', '新手把模板类的友元 `operator<<` 拆到类外写，90% 会遇到 `undefined reference` 链接报错；直接放类内一行写完最稳！']
          ],
          [
            { q: '给类模板 `template<typename T> class Wrap` 重载友元 `operator<<`，最简洁无链接隐患的做法是？', opts: ['把定义直接写在类模板内部作为内联友元', '写成宏定义', '设为 `static` 成员', '拆成 `.cpp` 文件'], ans: 0, exp: '类内定义非模板友元函数随类模板实例化自动生成，简洁且无符号匹配烦恼。' },
            { q: '友元函数 `operator<<` 访问类模板的 `private` 成员 `val_` 合法吗？', opts: ['合法', '模板类不能有友元', '仅 `int` 合法', '不合法'], ans: 0, exp: '友元机制在类模板中同样有效。' }
          ]
        )
      ]),

      L('t13-3', '13.3', '本章小结',
        '模板是 C++ 泛型编程与整个 STL 标准库的发动机，实现“一套代码，全类型零开销复用”。',
        [
          '==函数模板== 泛化算法（如 `std::sort`、`std::max`）；==类模板== 泛化数据结构（如 `std::vector<T>`、`std::map<K,V>`）。',
          '记住四大易错点：① 推导混型冲突要显式 `<T>`；② 函数模板不能偏特化；③ 模板定义一般放头文件；④ 依赖类型前加 `typename`（如 `typename T::iterator`）。'
        ],
        {
          title: 'tpl_recap.cpp（函数模板与类模板协同打印泛型数组）',
          code: String.raw`#include <iostream>
template <typename T, std::size_t N>
void printArr(const T (&a)[N]) {
    for (std::size_t i = 0; i < N; ++i) std::cout << a[i] << " ";
    std::cout << "\n";
}
int main() {
    int a[] = {1, 2, 3};
    double b[] = {1.1, 2.2};
    printArr(a); printArr(b);
    return 0;
}`,
          output: `1 2 3 
1.1 2.2 `
        },
        [
          ['思维衔接', '第 13 章模板 → 第 14 章 STL', '理解了函数模板与类模板，下一章的 `vector<T>`、`map<K,V>` 与 `<algorithm>` 源码就不再神秘！']
        ],
        [
          { q: '以下哪项**不是**使用模板的主要优点？', opts: ['避免为不同类型重复复制粘贴相同代码', '编译期生成强类型代码，运行零额外开销', '自动把程序变成解释型脚本语言', '支撑 STL 通用容器与算法'], ans: 2, exp: '模板仍是纯编译期静态强类型机制，与解释型脚本无关。' },
          { q: '在模板内部声明依赖类型（如容器 `C` 的迭代器）时，前边须加的关键字是？', opts: ['`virtual`', '`typename`', '`static`', '`friend`'], ans: 1, exp: '需写 `typename C::iterator it;` 告知编译器它是一个类型而非静态变量。' }
        ]
      )
    ]
  });
})();
