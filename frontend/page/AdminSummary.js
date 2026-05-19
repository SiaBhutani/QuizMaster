export default {
  template: `
    <div class="p-4">
      <h2 class="mb-4">Welcome Admin,</h2>

      <div class="row mb-4">
        <div class="col-md-3 mb-3" v-for="(val, key) in summary" :key="key">
          <div class="card shadow text-center">
            <div class="card-body">
              <h5 class="card-title">Total {{ key.charAt(0).toUpperCase() + key.slice(1) }}</h5>
              <p class="display-6 fw-bold text-primary">{{ val }}</p>
            </div>
          </div>
        </div>
      </div>

      <div class="row mb-5 mx-auto">
          <div class="col-md-7 mb-4">
            <canvas id="subjectScoreChart"></canvas>
          </div>
          <div class="col-md-4 mb-4 mx-auto">
            <canvas id="subjectAttemptChart"></canvas>
          </div>
        </div>
    </div>
  `,

  data() {
    return {
      summary: {
        users: 0,
        questions: 0,
        attempts: 0,
        subjects: 0,
      },
      chartData: {
        subjects: [],
        subject_attempt_counts: [],
        subject_score_labels: [],
        subject_score_values: [],
      },
      subjectScoreChart: null,
      subjectAttemptChart: null,
    };
  },

  async mounted() {
    try {
      const summaryRes = await fetch(`${location.origin}/api/admin-summary`, {
        headers: {
          "Authentication-Token": this.$store.state.auth_token,
        },
      });

      const scoreRes = await fetch(
        `${location.origin}/api/admin/subject-wise-chart`,
        {
          headers: {
            "Authentication-Token": this.$store.state.auth_token,
          },
        }
      );

      if (summaryRes.ok && scoreRes.ok) {
        const summaryData = await summaryRes.json();
        const scoreData = await scoreRes.json();

        this.summary = summaryData.summary;
        this.chartData.subjects = summaryData.subject_chart.labels;
        this.chartData.subject_attempt_counts = summaryData.subject_chart.data;

        this.chartData.subject_score_labels = scoreData.map((s) => s.subject);
        this.chartData.subject_score_values = scoreData.map(
          (s) => s.highest_score
        );
        console.log("Labels:", this.chartData.subject_score_labels);
        console.log("Scores:", this.chartData.subject_score_values);

        this.renderCharts();
      } else {
        alert("Failed to load admin dashboard data.");
      }
    } catch (err) {
      console.error("Error loading dashboard:", err);
    }
  },

  methods: {
    renderCharts() {
      this.$nextTick(() => {
        if (this.subjectScoreChart) this.subjectScoreChart.destroy();
        if (this.subjectAttemptChart) this.subjectAttemptChart.destroy();

        const ctx1 = document.getElementById("subjectScoreChart");
        this.subjectScoreChart = new Chart(ctx1, {
          type: "bar",
          data: {
            labels: this.chartData.subject_score_labels,
            datasets: [
              {
                label: "Highest Score",
                data: this.chartData.subject_score_values,
                backgroundColor: "rgba(75, 192, 192, 0.7)",
                borderColor: "rgba(75, 192, 192, 1)",
                borderWidth: 1,
              },
            ],
          },
          options: {
            responsive: true,
            plugins: {
              title: {
                display: true,
                text: "Highest Score per Subject",
              },
              legend: {
                display: false,
              },
            },
            scales: {
              y: {
                beginAtZero: true,
              },
            },
          },
        });

        const ctx2 = document.getElementById("subjectAttemptChart");
        this.subjectAttemptChart = new Chart(ctx2, {
          type: "doughnut",
          data: {
            labels: this.chartData.subjects,
            datasets: [
              {
                label: "Attempts per Subject",
                data: this.chartData.subject_attempt_counts,
                backgroundColor: [
                  "#36a2eb",
                  "#ff6384",
                  "#ffcd56",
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
                text: "Attempts Distribution by Subject",
              },
            },
          },
        });
      });
    },
  },
};
