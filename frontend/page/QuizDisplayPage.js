export default {
  props: ["quiz_id"],
  template: `
    <div class="container py-5">
      <div class="text-center mb-4">
        <h2 class="fw-bold">{{ quiz_name }}</h2>
        <p class="text-danger fs-5"><strong>Time Left:</strong> {{ formatTime() }}</p>
      </div>

      <div
        v-for="(q, index) in questions"
        :key="q.id"
        class="mb-5 p-4 bg-white rounded shadow-sm"
      >
        <p class="fw-semibold fs-5">Q{{ index + 1 }}: {{ q.question_statement }}</p>
        <div class="form-check mb-2" v-for="i in 4" :key="i">
          <input
            class="form-check-input"
            type="radio"
            :name="'question-' + q.id"
            :value="i"
            v-model="user_answers[q.id]"
          />
          <label class="form-check-label">
            {{ getOptionText(q, i) }}
          </label>
        </div>
      </div>

      <div class="text-center">
        <button class="btn btn-success px-4 py-2" @click="submitQuiz">
          Submit Quiz
        </button>
      </div>
    </div>
  `,
  data() {
    return {
      quiz_name: "",
      questions: [],
      user_answers: {},
      timeLeft: 0,
      timerInterval: null,
    };
  },
  async mounted() {
    try {
      const res = await fetch(`${location.origin}/api/quiz/${this.quiz_id}`, {
        headers: {
          "Authentication-Token": this.$store.state.auth_token,
        },
      });

      if (!res.ok) throw new Error("Failed to fetch quiz");

      const data = await res.json();
      this.quiz_name = data.name;
      this.questions = data.questions || [];
      const [hours, minutes, seconds] = data.time_duration
        .split(":")
        .map(Number);
      this.timeLeft = hours * 3600 + minutes * 60 + seconds;

      this.startTimer();
    } catch (err) {
      console.error(err);
    }
  },
  methods: {
    getOptionText(q, i) {
      return q[`option${i}`];
    },
    convertTimeToSeconds(timeStr) {
      const [h, m, s] = timeStr.split(":").map(Number);
      return h * 3600 + m * 60 + s;
    },
    startTimer() {
      this.timerInterval = setInterval(() => {
        if (this.timeLeft > 0) {
          this.timeLeft--;
        } else {
          clearInterval(this.timerInterval);
          this.submitQuiz(); // Auto-submit
        }
      }, 1000);
    },
    async submitQuiz() {
      clearInterval(this.timerInterval);

      let score = 0;
      for (const q of this.questions) {
        const selected = this.user_answers[q.id];
        const correct = q.correct_option;
        console.log(`Q${q.id}: selected = ${selected}, correct = ${correct}`);
        if (selected == correct) {
          score++;
        }
      }

      try {
        const res = await fetch(
          `${location.origin}/api/quiz/${this.quiz_id}/save-score`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Authentication-Token": this.$store.state.auth_token,
            },
            body: JSON.stringify({ total_score: score }),
          }
        );

        if (res.ok) {
          console.log("quiz_id passed to result page:", this.quiz_id);
          this.$router.push(`/quiz/${this.quiz_id}/result`);
        } else {
          console.error("Failed to save quiz result.");
        }
      } catch (err) {
        console.error(err);
      }
    },
    formatTime() {
      const m = Math.floor(this.timeLeft / 60)
        .toString()
        .padStart(2, "0");
      const s = (this.timeLeft % 60).toString().padStart(2, "0");
      return `${m}:${s}`;
    },
  },
};
