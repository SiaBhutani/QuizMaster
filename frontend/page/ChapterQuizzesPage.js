export default {
  template: `
    <div class="container py-4">
      <h3 class="mb-3">Quizzes for {{ chapterName }}</h3>

      <div class="mb-3">
      <input
  v-model="searchQuery"
  class="form-control w-50 mx-auto"
  placeholder="🔍 Search quizzes by title or description..."
/></div>

      <table v-if="quizzes.length" class="table table-bordered shadow-sm rounded">
        <thead class="table-light">
          <tr>
            <th>Sno.</th>
            <th>Quiz Title</th>
            <th>Description</th>
            <th>Duration</th>
            <th class="text-center">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(quiz, index) in filteredQuizzes" :key="quiz.id">
            <td>{{ index + 1 }}</td>
            <td>{{ quiz.name }}</td>
            <td>{{ quiz.description }}</td>
            <td>{{ quiz.time_duration }}</td>
            <td class="text-center">
              <button class="btn btn-info btn-sm me-2" @click="viewQuiz(quiz.id)">View</button>
              <button class="btn btn-warning btn-sm me-2" @click="openEditModal(quiz)">Edit</button>
              <button class="btn btn-danger btn-sm" @click="deleteQuiz(quiz.id)">Delete</button>
            </td>
          </tr>
        </tbody>
      </table>

      <div v-else class="text-center text-muted my-5">No quizzes found.</div>


      <button class="btn btn-light position-fixed shadow rounded-pill" 
              style="bottom: 30px; right: 30px; z-index: 1000; color:#305CDE; height:50px; font-size:18px" 
              @click="openAddModal">➕ Add Quiz</button>

      <!-- Modal -->
      <div class="modal fade show" tabindex="-1" style="display: block;" v-if="showModal">
        <div class="modal-dialog">
          <div class="modal-content">
            <div class="modal-header">
              <h5 class="modal-title">{{ isEditing ? 'Edit Quiz' : 'Add New Quiz' }}</h5>
              <button type="button" class="btn-close" @click="closeModal"></button>
            </div>
            <div class="modal-body">
              <input v-model="currentQuiz.name" class="form-control mb-2" placeholder="Quiz Title" />
              <textarea v-model="currentQuiz.description" class="form-control mb-2" placeholder="Quiz Description"></textarea>
              <input v-model.number="currentQuiz.durationInMinutes" type="number" min="1" class="form-control mb-2" placeholder="Duration (in minutes)" />
            </div>
            <div class="modal-footer">
              <button class="btn btn-secondary" @click="closeModal">Cancel</button>
              <button class="btn btn-primary" @click="isEditing ? updateQuiz() : addQuiz()">
                {{ isEditing ? 'Update' : 'Add' }}
              </button>
            </div>
          </div>
        </div>
      </div>
      <div v-if="showModal" class="modal-backdrop fade show"></div>
    </div>
  `,
  data() {
    return {
      chapterId: null,
      chapterName: "",
      quizzes: [],
      showModal: false,
      isEditing: false,
      searchQuery: "",
      currentQuiz: {
        id: null,
        name: "",
        description: "",
        durationInMinutes: null,
      },
    };
  },
  computed: {
    filteredQuizzes() {
      if (!this.searchQuery.trim()) return this.quizzes;
      const keyword = this.searchQuery.trim().toLowerCase();
      if (!keyword) return this.quizzes;

      return this.quizzes.filter((quiz) => {
        return (
          quiz.name.toLowerCase().includes(keyword) ||
          quiz.description.toLowerCase().includes(keyword)
        );
      });
    },
  },

  methods: {
    async fetchQuizzes() {
      if (!this.chapterId) return;
      try {
        const res = await fetch(
          `${location.origin}/api/chapter/${this.chapterId}/quiz`,
          {
            method: "GET",
            headers: { "Authentication-Token": this.$store.state.auth_token },
          }
        );
        if (!res.ok) throw new Error("Failed to fetch quizzes");
        this.quizzes = await res.json();
      } catch (err) {
        console.error("Error fetching quizzes:", err);
        this.quizzes = [];
      }
    },

    async fetchChapter() {
      if (!this.chapterId) return;
      try {
        const res = await fetch(
          `${location.origin}/api/chapter/${this.chapterId}`,
          {
            method: "GET",
            headers: { "Authentication-Token": this.$store.state.auth_token },
          }
        );
        if (!res.ok) throw new Error("Failed to fetch chapter");
        const chapter = await res.json();
        this.chapterName = chapter.name;
      } catch (err) {
        console.error("Error fetching chapter:", err);
        this.chapterName = "Unknown";
      }
    },

    async addQuiz() {
      try {
        const duration = this.minutesToTime(this.currentQuiz.durationInMinutes);

        const payload = {
          name: this.currentQuiz.name,
          description: this.currentQuiz.description,
          time_duration: duration,
        };

        const res = await fetch(
          `${location.origin}/api/chapter/${this.chapterId}/quizzes`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Authentication-Token": this.$store.state.auth_token,
            },
            body: JSON.stringify(payload),
          }
        );

        if (!res.ok) throw new Error("Failed to add quiz");

        this.closeModal();
        this.fetchQuizzes();
      } catch (err) {
        console.error("Error adding quiz:", err);
      }
    },

    async updateQuiz() {
      try {
        const duration = this.minutesToTime(this.currentQuiz.durationInMinutes);
        const payload = {
          name: this.currentQuiz.name,
          description: this.currentQuiz.description,
          time_duration: duration,
        };

        const res = await fetch(
          `${location.origin}/api/quiz/${this.currentQuiz.id}`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              "Authentication-Token": this.$store.state.auth_token,
            },
            body: JSON.stringify(payload),
          }
        );

        if (!res.ok) throw new Error("Failed to update quiz");

        this.closeModal();
        this.fetchQuizzes();
      } catch (err) {
        console.error("Error updating quiz:", err);
      }
    },

    async deleteQuiz(id) {
      if (!confirm("Are you sure you want to delete this quiz?")) return;
      try {
        await fetch(`${location.origin}/api/quiz/${id}`, {
          method: "DELETE",
          headers: {
            "Authentication-Token": this.$store.state.auth_token,
          },
        });
        this.fetchQuizzes();
      } catch (err) {
        console.error("Error deleting quiz:", err);
      }
    },

    viewQuiz(id) {
      this.$router.push(`/quiz/${id}/questions`);
    },

    openAddModal() {
      this.showModal = true;
      this.isEditing = false;
      this.currentQuiz = {
        id: null,
        name: "",
        description: "",
        durationInMinutes: null,
      };
    },

    openEditModal(quiz) {
      this.showModal = true;
      this.isEditing = true;
      const [hours, minutes] = quiz.time_duration.split(":");
      this.currentQuiz = {
        id: quiz.id,
        name: quiz.name,
        description: quiz.description,
        durationInMinutes: parseInt(hours) * 60 + parseInt(minutes),
      };
    },

    closeModal() {
      this.showModal = false;
      this.currentQuiz = {
        id: null,
        name: "",
        description: "",
        durationInMinutes: null,
      };
    },

    minutesToTime(minutes) {
      const h = String(Math.floor(minutes / 60)).padStart(2, "0");
      const m = String(minutes % 60).padStart(2, "0");
      return `${h}:${m}:00`;
    },
  },

  created() {
    this.chapterId = this.$route.params.chapterId;
    if (!this.chapterId) {
      console.error("Chapter ID is missing in route");
      return;
    }
    this.fetchChapter();
    this.fetchQuizzes();
  },
};
