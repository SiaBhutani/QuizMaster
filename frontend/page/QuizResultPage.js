export default {
    props: ["quiz_id"],
    template: `
    <div class="container py-5">
  <div class="text-center bg-light p-5 rounded shadow">
    <h2 class="mb-4 text-primary fw-bold">Quiz Results</h2>
    <p class="fs-4">🎯 <strong>Your Score:</strong> {{ score }}</p>

    <router-link to="/udashboard" class="btn btn-outline-primary mt-4">
      Go to Dashboard
    </router-link>
  </div>
</div>

    `,

    data() {
    return {
      score: null
    };
    },
    
    async mounted() {
    const res = await fetch(
      `${location.origin}/api/quiz/${this.quiz_id}/result`,
      {
        headers: {
          "Authentication-Token": this.$store.state.auth_token
        }
      }
    );

    if (res.ok) {
      const data = await res.json();
        this.score = data.total_score;
        console.log(data.total_score)
    } else {
      console.error("Failed to fetch quiz result.");
    }
  }
};
