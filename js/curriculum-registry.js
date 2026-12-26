// 教材三级目录注册中心：大章节 (Chapter) -> 子章节 (Section) -> 子知识点 (Topic)
(function () {
  const chapters = [];
  const topicMap = Object.create(null);
  const topicOrder = [];

  // 便捷构造单个知识点对象（支持可选第 9 参数 extraPrograms 存放多个可折叠经典算法程序）
  function T(id, num, title, summary, points, program, distinctions, quizzes, extraPrograms) {
    return {
      id,
      num,
      title,
      summary,
      points: points || [],
      program: program || null,
      extraPrograms: extraPrograms || [],
      distinctions: distinctions || [],
      quizzes: quizzes || []
    };
  }

  // 便捷构造子章节（包含多个子知识点）
  function S(id, num, title, topics) {
    return { id, num, title, isLeaf: false, topics };
  }

  // 便捷构造无下级拆分的独立节（直接可点击进入，如 1.2 / 1.4 / 3.2 / 6.1 / 7.1 等）
  function L(id, num, title, summary, points, program, distinctions, quizzes, extraPrograms) {
    return {
      id,
      num,
      title,
      isLeaf: true,
      topic: T(id, num, title, summary, points, program, distinctions, quizzes, extraPrograms)
    };
  }

  function registerChapter(ch) {
    chapters.push(ch);
    for (const sec of ch.sections) {
      if (sec.isLeaf && sec.topic) {
        const t = sec.topic;
        t.chapterId = ch.id;
        t.chapterTitle = ch.title;
        t.sectionId = sec.id;
        t.sectionTitle = `${sec.num} ${sec.title}`.trim();
        topicMap[t.id] = t;
        topicOrder.push(t.id);
      } else if (Array.isArray(sec.topics)) {
        for (const t of sec.topics) {
          t.chapterId = ch.id;
          t.chapterTitle = ch.title;
          t.sectionId = sec.id;
          t.sectionTitle = `${sec.num} ${sec.title}`.trim();
          topicMap[t.id] = t;
          topicOrder.push(t.id);
        }
      }
    }
  }

  window.CPP_BOOK = {
    chapters,
    topicMap,
    topicOrder,
    registerChapter,
    T,
    S,
    L
  };
})();
