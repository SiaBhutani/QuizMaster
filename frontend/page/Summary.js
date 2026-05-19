export default {
  template: `
      <div class="p-4">
        <h2 class="mb-4">Welcome, {{ $store.state.fullname }}</h2>
  
        <div v-if="attempts.length > 0" class="row mb-4">
  <div class="col-md-4 mb-3">
    <div class="card shadow text-center">
      <div class="card-body">
        <h5 class="card-title">Total Quizzes</h5>
        <p class="display-6 fw-bold text-primary">{{ totalQuizzes }}</p>
      </div>
    </div>
  </div>
  <div class="col-md-4 mb-3">
    <div class="card shadow text-center">
      <div class="card-body">
        <h5 class="card-title">Avg. Score</h5>
        <p class="display-6 fw-bold text-primary">{{ avgScore }}</p>
      </div>
    </div>
  </div>
  <div class="col-md-4 mb-3">
    <div class="card shadow text-center">
      <div class="card-body">
        <h5 class="card-title">Best Score</h5>
        <p class="display-6 fw-bold text-primary">{{ bestScore }}</p>
      </div>
    </div>
  </div>
</div>


        <div v-if="attempts.length > 0" class="row mb-5 mx-auto">
          <div class="col-md-7 mb-4">
            <canvas id="scoreChart"></canvas>
          </div>
          <div class="col-md-4 mb-4 mx-auto">
            <canvas id="categoryChart"></canvas>
          </div>
        </div>
  
        <div v-else class="alert alert-info">No quiz attempts found.</div>
      </div>
    `,

  data() {
    return {
      attempts: [],
      scoreChart: null,
      categoryChart: null,
    };
  },

  async mounted() {
    const res = await fetch(`${location.origin}/api/user/quiz-attempts`, {
      headers: {
        "Authentication-Token": this.$store.state.auth_token,
      },
    });

    if (res.ok) {
      const data = await res.json();
      this.attempts = data;
      this.renderCharts();
    } else {
      console.error("Failed to load attempts.");
    }
  },

  methods: {
    renderCharts() {
      if (this.attempts.length === 0) return;

      this.$nextTick(() => {
        // Destroy old charts if they exist
        if (this.scoreChart) this.scoreChart.destroy();
        if (this.categoryChart) this.categoryChart.destroy();

        // Score Chart
        const labels = this.attempts.map((a) => a.quiz_name);
        const scores = this.attempts.map((a) => a.total_score);

        const ctxScore = document.getElementById("scoreChart");
        this.scoreChart = new Chart(ctxScore, {
          type: "bar",
          data: {
            labels: labels,
            datasets: [
              {
                label: "Scores",
                data: scores,
                backgroundColor: "rgba(54, 162, 235, 0.6)",
                borderColor: "rgba(54, 162, 235, 1)",
                borderWidth: 1,
              },
            ],
          },
          options: {
            responsive: true,
            plugins: {
              legend: { display: false },
              title: {
                display: true,
                text: "Quiz Scores",
              },
            },
            scales: {
              y: {
                beginAtZero: true,
              },
            },
          },
        });

        //Doughnut Chart
        const categoryData = {};
        this.attempts.forEach((a) => {
          const category = a.subject_name || "Uncategorized";
          if (!categoryData[category]) categoryData[category] = 0;
          categoryData[category] += 1; // Count attempts, not score
        });

        const ctxCategory = document.getElementById("categoryChart");
        this.categoryChart = new Chart(ctxCategory, {
          type: "doughnut",
          data: {
            labels: Object.keys(categoryData),
            datasets: [
              {
                data: Object.values(categoryData),
                backgroundColor: [
                  "#36a2eb",
                  "#ffcd56",
                  "#ff6384",
                  "#4bc0c0",
                  "#9966ff",
                  "#c9cbcf",
                ],
              },
            ],
          },
          options: {
            responsive: true,
            plugins: {
              title: {
                display: true,
                text: "Subject-wise Attempts",
              },
            },
          },
        });
      });
    },
  },
  computed: {
    totalQuizzes() {
      return this.attempts.length;
    },
    avgScore() {
      if (this.attempts.length === 0) return 0;
      const total = this.attempts.reduce((sum, a) => sum + a.total_score, 0);
      return (total / this.attempts.length).toFixed(1);
    },
    bestScore() {
      if (this.attempts.length === 0) return 0;
      return Math.max(...this.attempts.map((a) => a.total_score));
    },
    totalMarks() {
      return this.attempts.reduce((sum, a) => sum + a.total_marks, 0);
    },
  },
};
