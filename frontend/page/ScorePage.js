export default {
  template: `
    <div class="container py-5">
      <div class="text-center mb-4">
        <h2 class="fw-bold">📝 My Quiz Attempts</h2>
        <p class="text-muted">Track your scores and progress</p>
      </div>
<div class="d-flex">
      <div class="mb-4 text-center flex-grow-1">
        <input
          v-model="searchTerm"
          type="text"
          class="form-control w-50 mx-auto"
          placeholder="🔍 Search by Quiz Name..."
        />
      </div>
      <div><button @click="create_csv">🖨️</button></div>
      </div>

      <div v-if="filteredAttempts.length > 0" class="d-flex justify-content-center">
        <table class="table table-bordered table-hover shadow rounded text-center">
          <thead class="table-primary">
            <tr>
              <th>Quiz Name</th>
              <th>Score</th>
              <th>Attempted On</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(attempt, index) in displayedAttempts" :key="attempt.quiz_id">
              <td class="fw-semibold">{{ attempt.quiz_name }}</td>
              <td>{{ attempt.total_score }} / {{ attempt.total_marks }}</td>
              <td>{{ new Date(attempt.timestamp).toLocaleString() }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-else class="text-center mt-5">
        <p class="text-muted">No quiz attempts found.</p>
      </div>

      <div v-if="filteredAttempts.length > limit" class="text-center mt-3">
        <button class="btn btn-primary" @click="toggleShowAll">
          {{ showAll ? 'Show Less' : 'Show More' }}
        </button>
      </div>
    </div>
  `,

  data() {
    return {
      attempts: [],
      searchTerm: "",
      showAll: false,
      limit: 5,
    };
  },

  computed: {
    filteredAttempts() {
      const term = this.searchTerm.toLowerCase();
      return this.attempts.filter((a) =>
        a.quiz_name.toLowerCase().includes(term)
      );
    },
    displayedAttempts() {
      return this.showAll
        ? this.filteredAttempts
        : this.filteredAttempts.slice(0, this.limit);
    },
  },

  async mounted() {
    const res = await fetch(`${location.origin}/api/user/quiz-attempts`, {
      headers: {
        "Authentication-Token": this.$store.state.auth_token,
      },
    });
    if (res.ok) {
      this.attempts = await res.json();
    } else {
      console.error("Failed to fetch quiz attempts.");
    }
  },

  methods: {
    async create_csv() {
      const res = await fetch(location.origin + "/create-csv", {
        headers: {
          "Authentication-Token": this.$store.state.auth_token,
        },
      });
      const task_id = (await res.json()).task_id;

      const interval = setInterval(async () => {
        const res = await fetch(`${location.origin}/get-csv/${task_id}`);
        if (res.ok) {
          console.log("data is ready");
          window.open(`${location.origin}/get-csv/${task_id}`);
          clearInterval(interval);
        }
      }, 100);
    },
    toggleShowAll() {
      this.showAll = !this.showAll;
    },
  },
};
