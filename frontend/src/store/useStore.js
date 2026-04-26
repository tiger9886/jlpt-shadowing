import { create } from 'zustand'

const DEMO_EXAMS = [
  {
    id: 'ex1',
    name: '2023年度 第1回',
    year: '2023',
    mondai: [
      {
        id: 'm1',
        label: '問題1 — 課題理解',
        questions: [
          { id: 'q1', title: '会話1', audioSrc: null, script: '田中さんは毎朝六時に起きて、駅まで歩いて行きます。そして電車で会社に通っています。', status: 'done', lastScore: 82, translation: null },
          { id: 'q2', title: '会話2', audioSrc: null, script: '山田先生はいつも授業の前に黒板に日付と学習目標を書きます。学生たちはそれを見てから質問があれば聞きます。', status: 'partial', lastScore: 65, translation: null },
          { id: 'q3', title: '会話3', audioSrc: null, script: 'このレストランは予約なしで入れますが、週末は混んでいるので早めに来た方がいいでしょう。', status: 'none', lastScore: null, translation: null },
        ],
      },
      {
        id: 'm2',
        label: '問題2 — ポイント理解',
        questions: [
          { id: 'q4', title: '問題2-1', audioSrc: null, script: '来週の会議は月曜日から水曜日に変更になりました。参加者は事前に資料を読んでおいてください。', status: 'none', lastScore: null, translation: null },
          { id: 'q5', title: '問題2-2', audioSrc: null, script: '電車が遅れているため、到着時間が変更になります。ご不便をおかけして申し訳ありません。', status: 'none', lastScore: null, translation: null },
        ],
      },
      {
        id: 'm3',
        label: '問題3 — 概要理解',
        questions: [
          { id: 'q6', title: '問題3-1', audioSrc: null, script: '環境問題について、私たちの日常生活でできることは多くあります。まずリサイクルを心がけることが大切です。', status: 'none', lastScore: null, translation: null },
        ],
      },
      {
        id: 'm4',
        label: '問題4 — 即時応答',
        questions: [
          { id: 'q7', title: '問題4-1', audioSrc: null, script: 'すみません、この近くにコンビニはありますか。', status: 'none', lastScore: null, translation: null },
          { id: 'q8', title: '問題4-2', audioSrc: null, script: '先生、レポートの締め切りはいつですか。', status: 'none', lastScore: null, translation: null },
        ],
      },
      {
        id: 'm5',
        label: '問題5 — 統合理解',
        questions: [
          { id: 'q9', title: '問題5-1', audioSrc: null, script: '日本の伝統文化として、茶道や花道などがあります。これらは外国人にも人気があり、体験教室も増えています。', status: 'none', lastScore: null, translation: null },
        ],
      },
    ],
  },
  {
    id: 'ex2',
    name: '2022年度 第2回',
    year: '2022',
    mondai: [
      {
        id: 'm6',
        label: '問題1 — 課題理解',
        questions: [
          { id: 'q10', title: '会話1', audioSrc: null, script: '新しいプロジェクトのメンバーは五人で、それぞれ異なる部署から選ばれました。', status: 'none', lastScore: null, translation: null },
          { id: 'q11', title: '会話2', audioSrc: null, script: 'このアパートは駅から徒歩十分で、スーパーも近くにあるので便利です。', status: 'none', lastScore: null, translation: null },
        ],
      },
      {
        id: 'm7',
        label: '問題2 — ポイント理解',
        questions: [
          { id: 'q12', title: '問題2-1', audioSrc: null, script: '明日の天気は晴れですが、夕方から雨が降る可能性があります。傘を持って行った方がいいでしょう。', status: 'none', lastScore: null, translation: null },
        ],
      },
    ],
  },
]

export const useStore = create((set, get) => ({
  exams: DEMO_EXAMS,
  activeQuestionId: null,
  loopEnabled: false,
  playbackSpeed: 1.0,

  // ── selectors ──
  getActiveQuestion() {
    const { exams, activeQuestionId } = get()
    for (const ex of exams) {
      for (const mo of ex.mondai) {
        const q = mo.questions.find(q => q.id === activeQuestionId)
        if (q) return { q, mo, ex }
      }
    }
    return null
  },

  getPrevNextQuestion() {
    const { exams, activeQuestionId } = get()
    const all = []
    for (const ex of exams)
      for (const mo of ex.mondai)
        for (const q of mo.questions)
          all.push(q.id)
    const idx = all.indexOf(activeQuestionId)
    return {
      prev: idx > 0 ? all[idx - 1] : null,
      next: idx < all.length - 1 ? all[idx + 1] : null,
    }
  },

  // ── actions ──
  setActiveQuestion: (id) => set({ activeQuestionId: id }),
  setLoopEnabled: (v) => set({ loopEnabled: v }),
  setPlaybackSpeed: (v) => set({ playbackSpeed: v }),

  updateQuestion: (qid, patch) =>
    set(state => ({
      exams: state.exams.map(ex => ({
        ...ex,
        mondai: ex.mondai.map(mo => ({
          ...mo,
          questions: mo.questions.map(q => q.id === qid ? { ...q, ...patch } : q),
        })),
      })),
    })),

  addQuestion: (examId, mondaiId, newQ) =>
    set(state => ({
      exams: state.exams.map(ex =>
        ex.id !== examId ? ex : {
          ...ex,
          mondai: ex.mondai.map(mo =>
            mo.id !== mondaiId ? mo : {
              ...mo,
              questions: [...mo.questions, newQ],
            }
          ),
        }
      ),
    })),

  addExam: (exam) => set(state => ({ exams: [...state.exams, exam] })),
}))
