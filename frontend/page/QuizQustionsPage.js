export default {
  template: `
    <div class="container py-4">
      <h3 class="mb-4">Questions for "{{ quiz.name }}"</h3>

      <div class="mb-3">
  <input
    v-model="searchQuery"
    type="text"
    class="form-control w-50 mx-auto"
    placeholder="🔍 Search by question statement..."
  />
</div>
      <div v-if="quiz.questions && quiz.questions.length">
        <div v-for="(q, index) in filteredQuestions" :key="q.id" class="card mb-3 shadow-sm">
          <div class="card-body">
            <h5 class="card-title">Q{{ index + 1 }}: {{ q.question_statement }}</h5>
            <ul class="list-group list-group-flush my-3">
              <li class="list-group-item">A. {{ q.option1 }}</li>
              <li class="list-group-item">B. {{ q.option2 }}</li>
              <li class="list-group-item">C. {{ q.option3 }}</li>
              <li class="list-group-item">D. {{ q.option4 }}</li>
            </ul>
            <p class="mb-2">
                <strong>Correct Option:</strong>
                <span v-if="q.correct_option === '1'">A: {{ q.option1 }}</span>
                <span v-else-if="q.correct_option === '2'">B: {{ q.option2 }}</span>
                <span v-else-if="q.correct_option === '3'">C: {{ q.option3 }}</span>
                <span v-else-if="q.correct_option === '4'">D: {{ q.option4 }}</span>
            </p>


            <button class="btn btn-sm btn-outline-primary me-2" @click="openModal('edit', q)">✏️ Edit</button>
            <button class="btn btn-sm btn-outline-danger" @click="deleteQuestion(q.id)">🗑️ Delete</button>
          </div>
        </div>
      </div>

      <div v-else class="text-muted text-center my-5">
        No questions found for this quiz.
      </div>

        <button class="btn btn-light position-fixed shadow rounded-pill" 
              style="bottom: 30px; right: 30px; z-index: 1000; color:#305CDE; height:50px; font-size:18px"
               @click="openModal('add')">➕ Add New Question</button>

      <!-- Modal Form -->
        <div class="modal d-block fade show" tabindex="-1" style="display: block;" v-if="showModal">
          <div class="modal-dialog modal-lg">
            <div class="modal-content">
              <div class="modal-header">
                <h5 class="modal-title">{{ modalMode === 'add' ? 'Add New Question' : 'Edit Question' }}</h5>
                <button type="button" class="btn-close" @click="closeModal()"></button>
              </div>
              <div class="modal-body">
                <form @submit.prevent="submitForm">
                  <div class="mb-3">
                    <label class="form-label">Question</label>
                    <input type="text" v-model="form.question_statement" class="form-control" required />
                  </div>
                  <div class="mb-3" v-for="i in 4" :key="i">
                    <label class="form-label">Option {{ i }}</label>
                    <input type="text" v-model="form['option' + i]" class="form-control" required />
                  </div>
                  <div class="mb-3">
                    <label class="form-label">Correct Option (1-4)</label>
                    <select class="form-select" v-model="form.correct_option" required>
                      <option v-for="i in 4" :key="i" :value="i">{{ i }}</option>
                    </select>
                  </div>
                  <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" @click="closeModal()">Cancel</button>
                    <button type="submit" class="btn btn-primary">
                      {{ modalMode === 'add' ? 'Add Question' : 'Update Question' }}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
      </div>
    </div>
  `,
  data() {
    return {
      quizId: null,
      searchQuery: "",
      quiz: {
        name: "",
        questions: [],
      },
      showModal: false,
      modalMode: "add",
      form: {
        id: null,
        question_statement: "",
        option1: "",
        option2: "",
        option3: "",
        option4: "",
        correct_option: 1,
      },
    };
  },
  computed: {
    filteredQuestions() {
      if (!this.searchQuery) return this.quiz.questions || [];
      return (this.quiz.questions || []).filter((q) =>
        q.question_statement
          .toLowerCase()
          .includes(this.searchQuery.toLowerCase())
      );
    },
  },
  methods: {
    async fetchQuizDetails() {
      try {
        const res = await fetch(`${location.origin}/api/quiz/${this.quizId}`, {
          headers: {
            "Authentication-Token": this.$store.state.auth_token,
          },
        });
        if (!res.ok) throw new Error("Failed to fetch quiz");
        this.quiz = await res.json();
      } catch (err) {
        console.error("Error fetching quiz:", err);
      }
    },
    openModal(mode, question = null) {
      this.modalMode = mode;
      if (mode === "edit" && question) {
        this.form = { ...question };
      } else {
        this.form = {
          id: null,
          question_statement: "",
          option1: "",
          option2: "",
          option3: "",
          option4: "",
          correct_option: 1,
        };
      }
      this.showModal = true;
    },
    closeModal() {
      this.showModal = false;
    },
    async submitForm() {
      try {
        const url =
          this.modalMode === "add"
            ? `${location.origin}/api/quiz/${this.quizId}/questions`
            : `${location.origin}/api/questions/${this.form.id}`;

        const method = this.modalMode === "add" ? "POST" : "PUT";

        const res = await fetch(url, {
          method,
          headers: {
            "Content-Type": "application/json",
            "Authentication-Token": this.$store.state.auth_token,
          },
          body: JSON.stringify({
            question_statement: this.form.question_statement,
            option1: this.form.option1,
            option2: this.form.option2,
            option3: this.form.option3,
            option4: this.form.option4,
            correct_option: this.form.correct_option,
          }),
        });

        if (!res.ok) throw new Error("Failed to submit question");
        this.closeModal();
        this.fetchQuizDetails();
      } catch (err) {
        console.error("Error submitting question:", err);
      }
    },
    async deleteQuestion(questionId) {
      if (!confirm("Are you sure you want to delete this question?")) return;

      try {
        const res = await fetch(
          `${location.origin}/api/questions/${questionId}`,
          {
            method: "DELETE",
            headers: {
              "Authentication-Token": this.$store.state.auth_token,
            },
          }
        );

        if (!res.ok) throw new Error("Failed to delete question");
        this.fetchQuizDetails();
      } catch (err) {
        console.error("Error deleting question:", err);
      }
    },
  },
  created() {
    this.quizId = this.$route.params.id;
    if (!this.quizId) {
      console.error("Quiz ID missing in route");
      return;
    }
    this.fetchQuizDetails();
  },
};
