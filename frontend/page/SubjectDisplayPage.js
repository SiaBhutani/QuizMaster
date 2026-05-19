export default {
  props: ["id"],
  template: `
    <div class="container py-5">
      <div class="text-center mb-4">
        <h1 class="fw-bold">{{ subject.name }}</h1>
        <p class="text-muted">Chapter Overview</p>
      </div>

      <div class="mb-4 d-flex justify-content-center">
        <input
          v-model="searchTerm"
          type="text"
          class="form-control w-50 shadow-sm"
          placeholder="🔍 Search chapters by name or description"
        />
      </div>

    

      <div v-if="filteredChapters.length > 0" class="table-responsive d-flex justify-content-center">
        <table class="table table-bordered table-hover shadow rounded text-center">
          <thead class="table-primary">
            <tr>
              <th scope="col">S.No.</th>
              <th scope="col">Chapter Name</th>
              <th scope="col">Description</th>
              <th scope="col">Action</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="(chapter, index) in filteredChapters"
              :key="chapter.id"
              class="align-middle"
            >
              <td>{{ index + 1 }}</td>
              <td class="fw-semibold">{{ chapter.name }}</td>
              <td>{{ chapter.description }}</td>
              <td>
                <button
                  class="btn btn-primary btn-sm px-3"
                  @click="$router.push('/subject/' + subject.id + '/chapters/' + chapter.id)"
                >
                  View
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

    
      <div v-else class="text-center mt-5">
        <p class="text-muted">🚫 No chapters found.</p>
      </div>
    </div>
  `,
  data() {
    return {
      chapters: [],
      subject: {},
      searchTerm: "",
    };
  },
  computed: {
    filteredChapters() {
      const search = this.searchTerm.toLowerCase();
      return this.chapters.filter(
        (chapter) =>
          chapter.name.toLowerCase().includes(search) ||
          chapter.description.toLowerCase().includes(search)
      );
    },
  },
  async mounted() {
    console.log("Auth Token:", this.$store.state.auth_token);

    const res1 = await fetch(`${location.origin}/api/subject/${this.id}`, {
      headers: {
        "Authentication-Token": this.$store.state.auth_token,
      },
    });
    if (res1.ok) {
      this.subject = await res1.json();
    }

    const res2 = await fetch(
      `${location.origin}/api/subject/${this.id}/chapters`,
      {
        headers: {
          "Authentication-Token": this.$store.state.auth_token,
        },
      }
    );
    const data = await res2.json();
    if (res2.ok) {
      this.chapters = Array.isArray(data) ? data : data.chapters || [];
    }
  },
};
