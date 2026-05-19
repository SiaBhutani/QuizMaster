export default {
  template: `
    <div class="container py-4">
  <h3 class="mb-4 text-center">Chapters for {{ subjectName }}</h3>

  <div class="mb-3">
    <input
      v-model="searchQuery"
      class="form-control w-50 mx-auto"
      placeholder="🔍 Search chapters by name or description..."
    />
  </div>

  <div v-if="filteredChapters.length === 0" class="alert alert-warning">
    No matching chapters found.
  </div>

  <table v-else class="table table-bordered shadow-sm">
    <thead class="table-light">
      <tr>
        <th>SNo.</th>
        <th>Name</th>
        <th>Description</th>
        <th class="text-center">Actions</th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="(chapter, index) in filteredChapters" :key="chapter.id">
        <td>{{ index + 1 }}</td>
        <td>{{ chapter.name }}</td>
        <td>{{ chapter.description }}</td>
        <td class="text-center">
          <button class="btn btn-info btn-sm me-2" @click="viewQuizzes(chapter.id)">View</button>
          <button class="btn btn-warning btn-sm me-2" @click="openEditDialog(chapter)">Edit</button>
          <button class="btn btn-danger btn-sm" @click="deleteChapter(chapter.id)">Delete</button>
        </td>
      </tr>
    </tbody>
  </table>


      <!-- Modal -->
      <div class="modal fade show" v-if="showChapterDialog" style="display: block; background: rgba(0,0,0,0.5);">
        <div class="modal-dialog">
          <div class="modal-content">
            <div class="modal-header">
              <h5 class="modal-title">{{ isEditing ? 'Edit Chapter' : 'Add New Chapter' }}</h5>
              <button type="button" class="btn-close" @click="closeDialog"></button>
            </div>
            <div class="modal-body">
              <input v-model="chapterForm.name" class="form-control my-2" placeholder="Chapter name" />
              <textarea v-model="chapterForm.description" class="form-control" placeholder="Description"></textarea>
            </div>
            <div class="modal-footer">
              <button class="btn btn-secondary" @click="closeDialog">Cancel</button>
              <button class="btn btn-success" @click="isEditing ? updateChapter() : addChapter()">
                {{ isEditing ? 'Update' : 'Add' }}
              </button>
            </div>
          </div>
        </div>
      </div>

      <button class="btn btn-light position-fixed shadow rounded-pill" 
              style="bottom: 30px; right: 30px; z-index: 1000; color:#305CDE; height:50px; font-size:18px"
              @click="prepareNewChapter">
        ➕ Add Chapter
      </button>
    </div>
  `,
  data() {
    return {
      subjectId: this.$route.params.id,
      subjectName: "",
      chapters: [],
      chapterForm: { name: "", description: "" },
      showChapterDialog: false,
      isEditing: false,
      editingChapterId: null,
      searchQuery: "",
    };
  },
  computed: {
    filteredChapters() {
      if (!this.searchQuery.trim()) return this.chapters;
      const keyword = this.searchQuery.trim().toLowerCase();
      return this.chapters.filter(
        (ch) =>
          ch.name.toLowerCase().includes(keyword) ||
          ch.description.toLowerCase().includes(keyword)
      );
    },
  },
  methods: {
    async fetchSubject() {
      const res = await fetch(
        `${location.origin}/api/subject/${this.subjectId}`,
        {
          headers: { "Authentication-Token": this.$store.state.auth_token },
        }
      );
      const subject = await res.json();
      this.subjectName = subject.name;
    },
    async fetchChapters() {
      const res = await fetch(
        `${location.origin}/api/subject/${this.subjectId}/chapters`,
        {
          headers: { "Authentication-Token": this.$store.state.auth_token },
        }
      );
      this.chapters = await res.json();
    },
    prepareNewChapter() {
      this.chapterForm = { name: "", description: "" };
      this.isEditing = false;
      this.editingChapterId = null;
      this.showChapterDialog = true;
    },
    openEditDialog(chapter) {
      this.chapterForm = {
        name: chapter.name,
        description: chapter.description,
      };
      this.editingChapterId = chapter.id;
      this.isEditing = true;
      this.showChapterDialog = true;
    },
    async addChapter() {
      await fetch(`${location.origin}/api/subject/${this.subjectId}/chapters`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authentication-Token": this.$store.state.auth_token,
        },
        body: JSON.stringify(this.chapterForm),
      });
      this.closeDialog();
      this.fetchChapters();
    },
    async updateChapter() {
      await fetch(`${location.origin}/api/chapter/${this.editingChapterId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authentication-Token": this.$store.state.auth_token,
        },
        body: JSON.stringify(this.chapterForm),
      });
      this.closeDialog();
      this.fetchChapters();
    },
    async deleteChapter(id) {
      if (confirm("Are you sure you want to delete this chapter?")) {
        await fetch(`${location.origin}/api/chapter/${id}`, {
          method: "DELETE",
          headers: { "Authentication-Token": this.$store.state.auth_token },
        });
        this.fetchChapters();
      }
    },
    viewQuizzes(chapterId) {
      this.$router.push(`/chapter/${chapterId}/quiz`);
    },
    closeDialog() {
      this.chapterForm = { name: "", description: "" };
      this.isEditing = false;
      this.editingChapterId = null;
      this.showChapterDialog = false;
    },
  },
  mounted() {
    this.fetchSubject();
    this.fetchChapters();
  },
};
