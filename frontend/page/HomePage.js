import SubjectCard from "../components/SubjectCard.js";
export default {
  template: `
      <div class="container py-5">
  
        <!-- Hero Section -->
        <div class="row align-items-center mb-5 bg-white p-4">
          <div class="col-md-6">
            <h1 class="fw-bold text-primary">Welcome to Quiz Master</h1>
            <p class="lead">Your Ultimate Learning Companion</p>
            <router-link to="/register" class="btn btn-primary btn-lg mt-3">Get Started</router-link>
          </div>
          <div class="col-md-6 text-center">
            <img src="/static/images/Lovepik_com-450070170-virtual learning concept online test flat vector illustration .png" alt="Quiz Master" class="img-fluid" style="max-height: 300px; margin-left:100px;">
          </div>
        </div>
  
        <!-- Features Section -->
        <div class="mb-5">
          <h2 class="text-center mb-4 ">Why Choose Quiz Master?</h2>
          <div class="row g-4">
            <div class="col-md-4" v-for="feature in features" :key="feature.title">
              <div class="card h-100 shadow-sm">
                <img :src="feature.image" class="card-img-top p-4" style="height: 150px; object-fit: contain;">
                <div class="card-body text-center">
                  <h5 class="card-title fw-bold">{{ feature.title }}</h5>
                  <p class="card-text">{{ feature.desc }}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
  
        <!-- Subjects Covered -->
        <div class="mb-4 text-center">
<h2 class="text-center mb-4 ">Subjects Covered</h2>
        <div class="row g-4">
      <div
        class="col-sm-12 col-md-4 col-lg-4 mb-4 h-100"
        v-for="sub in subjects"
        :key="sub.id"
      >
        <!-- Wrap SubjectCard inside col -->
        <SubjectCard
          :name="sub.name"
          :description="sub.description"
          :sub_id="sub.id"
        />
      </div>
    </div>
    </div>
    `,
  components: {
    SubjectCard,
  },
  data() {
    return {
      features: [
        {
          title: "Topic-Wise Practice",
          desc: "Practice questions by chapter or subject for better focus.",
          image: "https://cdn-icons-png.flaticon.com/512/3135/3135755.png",
        },
        {
          title: "Real-Time Scoring",
          desc: "Get instant results and understand your performance.",
          image: "https://cdn-icons-png.flaticon.com/512/1828/1828911.png",
        },
        {
          title: "Performance Reports",
          desc: "Track your progress with charts and feedback.",
          image: "https://cdn-icons-png.flaticon.com/512/2166/2166820.png",
        },
      ],
      subjects: [],
    };
  },
  methods: {
    async fetchSubjects() {
      try {
        const token = localStorage.getItem("auth_token"); // or however you're storing the token
        const response = await fetch("/api/subjects", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        const data = await response.json();
        this.subjects = data;
      } catch (error) {
        console.error("Error fetching subjects:", error);
      }
    },
  },
  mounted() {
    console.log("Home component with images mounted.");
    this.fetchSubjects();
  },
};
