export default {
  props: ["id", "chapter_id"],
  template: `
    <div class="container my-5">
      <div class="text-center mb-4">
        <h2 class="fw-bold">{{ chapter_name }}</h2>
        <p class="text-muted">Available Quizzes</p>
      </div>


      <div class="mb-4 text-center">
        <input
          v-model="searchTerm"
          type="text"
          class="form-control w-50 mx-auto"
          placeholder="🔍 Search quizzes..."
        />
      </div>

      <div v-if="filteredQuizzes.length > 0" class="table-responsive">
        <table class="table table-striped table-bordered table-hover shadow rounded">
          <thead class="table-primary text-center">
            <tr>
              <th scope="col">S.No.</th>
              <th scope="col">Quiz Name</th>
              <th scope="col">Description</th>
              <th scope="col">Time Duration</th>
              <th scope="col">Action</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(q, index) in filteredQuizzes" :key="q.id" class="align-middle text-center">
              <td>{{ index + 1 }}</td>
              <td class="fw-semibold">{{ q.name }}</td>
              <td>{{ q.description || 'No description available' }}</td>
              <td>{{q.time_duration}}</td>
              <td>
                <button
                  class="btn btn-success btn-sm px-3"
                  @click="$router.push('/subject/' + id + '/chapters/' + chapter_id + '/quiz/' + q.id)"
                >
                  Start Attempt
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-else class="text-center mt-5">
        <p class="text-muted">🚫 No quizzes found.</p>
      </div>
    </div>
  `,
  data() {
    return {
      quiz: [],
      chapter_name: "",
      searchTerm: "",
    };
  },
  computed: {
    filteredQuizzes() {
      if (!this.searchTerm.trim()) return this.quiz;
      const term = this.searchTerm.toLowerCase();
      return this.quiz.filter(
        (q) =>
          q.name.toLowerCase().includes(term) ||
          (q.description && q.description.toLowerCase().includes(term))
      );
    },
  },
  async mounted() {
    try {
      console.log("Fetching quizzes for chapter_id:", this.chapter_id);
      const res = await fetch(
        `${location.origin}/api/chapter/${this.chapter_id}/quizzes`,
        {
          headers: {
            "Authentication-Token": this.$store.state.auth_token,
          },
        }
      );

      if (!res.ok) {
        console.error("Failed to fetch quiz data. Status:", res.status);
        return;
      }

      const data = await res.json();
      console.log("API Response:", data);

      this.chapter_name = data.name || "Unnamed Chapter";
      this.quiz = Array.isArray(data.quizzes) ? data.quizzes : [];
    } catch (error) {
      console.error("⚠️ Error during fetch:", error);
    }
  },
};
