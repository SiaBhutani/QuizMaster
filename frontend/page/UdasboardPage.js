import SubjectCard from "../components/SubjectCard.js";

export default {
  template: `
    <div class="container py-4">
      <h2 class="text-center mb-4">Hi, {{ $store.state.fullname }}</h2>
      <h3 class="mb-3 m-4">Subjects List</h3>

      <div class="mb-4 text-center">
        <input
          type="text"
          class="form-control w-50 mx-auto"
          placeholder="🔍 Search subjects..."
          v-model="searchQuery"
        />
      </div>

      <div class="row">
        <div
          class="col-sm-12 col-md-6 col-lg-4 mb-4"
          v-for="sub in filteredSubjects"
          :key="sub.id"
        >
          <SubjectCard
            :name="sub.name"
            :description="sub.description"
            :sub_id="sub.id"
          />
        </div>
      </div>
    </div>
  `,

  data() {
    return {
      subjects: [],
      searchQuery: "",
    };
  },

  computed: {
    filteredSubjects() {
      if (!this.searchQuery.trim()) return this.subjects;
      return this.subjects.filter((sub) =>
        sub.name.toLowerCase().includes(this.searchQuery.toLowerCase())
      );
    },
  },

  async mounted() {
    const res = await fetch(location.origin + "/api/subjects", {
      headers: {
        "Authentication-Token": this.$store.state.auth_token,
      },
    });
    this.subjects = await res.json();
  },

  components: {
    SubjectCard,
  },
};
