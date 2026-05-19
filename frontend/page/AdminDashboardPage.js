export default {
  template: `
    <div class="container py-4">
      <h2 class="text-center mb-4">Manage Subjects</h2>
      <div class="mb-3">
  <input
    v-model="searchQuery"
    class="form-control w-50 mx-auto"
    placeholder="🔍 Search subjects by name or description..."
  />
</div>
      <!-- Subject Cards -->
      <div class="row">
        <div v-for="sub in filteredSubjects" :key="sub.id" class="col-md-4 mb-4">
          <div class="card shadow p-3 w-100" 
               style="max-width: 600px; min-height: 260px; cursor: pointer;"
               @click="goToManageChapters(sub.id)">
            <div class="card-body">
              <h5 class="card-title fw-bold">{{ sub.name }}</h5>
              <hr>
              <p class="card-text text-muted mt-4">{{ sub.description }}</p>
            </div>
            <div class="card-footer d-flex justify-content-evenly" @click.stop>
              <button class="btn btn-primary w-50 mx-2" @click="openEditDialog(sub)">Edit</button>
              <button class="btn btn-danger w-50 mx-2" @click="deleteSubject(sub.id)">Delete</button>
            </div>
          </div>
        </div>
      </div>

      <button class="btn btn-light position-fixed shadow rounded-pill" 
              style="bottom: 30px; right: 30px; z-index: 1000;color:#305CDE;height:50px;font-size:18px"
              @click="showAddDialog = true">
        ➕ Add Subject
      </button>

      <!--Modal -->
      <div class="modal fade show" v-if="showAddDialog" style="display: block; background: rgba(0,0,0,0.5);">
        <div class="modal-dialog">
          <div class="modal-content">
            <div class="modal-header">
              <h5 class="modal-title">{{ isEditing ? 'Edit Subject' : 'Add New Subject' }}</h5>
              <button type="button" class="btn-close" @click="closeDialog"></button>
            </div>
            <div class="modal-body">
              <input class="form-control my-2" v-model="newSubject.name" placeholder="Subject name" />
              <textarea class="form-control" v-model="newSubject.description" placeholder="Description"></textarea>
            </div>
            <div class="modal-footer">
              <button class="btn btn-secondary" @click="closeDialog">Cancel</button>
              <button class="btn btn-success" @click="isEditing ? updateSubject() : addSubject()">
                {{ isEditing ? 'Update' : 'Add' }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  data() {
    return {
      subjects: [],
      newSubject: { name: "", description: "" },
      showAddDialog: false,
      isEditing: false,
      searchQuery: "",
    };
  },
  computed: {
    filteredSubjects() {
      if (!this.searchQuery.trim()) return this.subjects;
      const keyword = this.searchQuery.trim().toLowerCase();
      return this.subjects.filter(
        (subj) =>
          subj.name.toLowerCase().includes(keyword) ||
          subj.description.toLowerCase().includes(keyword)
      );
    },
  },

  methods: {
    async fetchSubjects() {
      const res = await fetch(`${location.origin}/api/subjects`, {
        headers: { "Authentication-Token": this.$store.state.auth_token },
      });
      this.subjects = await res.json();
    },
    async addSubject() {
      await fetch(`${location.origin}/api/subjects`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authentication-Token": this.$store.state.auth_token,
        },
        body: JSON.stringify(this.newSubject),
      });
      this.resetForm();
      this.fetchSubjects();
    },
    async deleteSubject(id) {
      if (confirm("Are you sure you want to delete this Subject?")) {
        await fetch(`${location.origin}/api/subject/${id}`, {
          method: "DELETE",
          headers: { "Authentication-Token": this.$store.state.auth_token },
        });
        this.fetchSubjects();
      }
    },
    openEditDialog(subject) {
      this.newSubject = { ...subject };
      this.isEditing = true;
      this.showAddDialog = true;
    },
    goToManageChapters(subId) {
      this.$router.push("/subject/" + subId + "/manage");
    },
    async updateSubject() {
      await fetch(`${location.origin}/api/subject/${this.newSubject.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authentication-Token": this.$store.state.auth_token,
        },
        body: JSON.stringify({
          name: this.newSubject.name,
          description: this.newSubject.description,
        }),
      });
      this.resetForm();
      this.fetchSubjects();
    },
    resetForm() {
      this.newSubject = { name: "", description: "" };
      this.showAddDialog = false;
      this.isEditing = false;
    },
    closeDialog() {
      this.resetForm();
    },
  },
  mounted() {
    this.fetchSubjects();
  },
};
