export default {
  template: `
    <div class="container py-5">
      <div class="text-center mb-4">
        <h1 class="fw-bold">Users</h1>
      </div>
      <div class='d-flex'>
      <div class="mb-3 flex-grow-1">
        <input
          type="text"
          v-model="searchQuery"
          class="form-control w-50 mx-auto"
          placeholder="🔍 Search by name or email..."
        />
      </div>
      <div><button @click=triggerExport>🖨️</button></div>
      </div>

      <div v-if="users.length > 0" class="table-responsive d-flex justify-content-center">
        <table class="table table-bordered shadow-sm">
          <thead class="table-light">
            <tr>
              <th scope="col">S.No.</th>
              <th scope="col">User Name</th>
              <th scope="col">Email</th>
              <th scope="col">Action</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(user, index) in filteredUsers" :key="user.id" class="align-middle">
              <td>{{ index + 1 }}</td>
              <td class="fw-semibold">{{ user.fullname }}</td>
              <td>{{ user.email }}</td>
              <td>
                <button class="btn btn-info btn-sm me-2" @click="viewUser(user)">
  View
</button>
                <button
                  class="btn btn-warning btn-sm me-2"
                  @click="flagUser(user)"
                >
                  {{ user.active ? 'Flag' : 'Unflag' }}
                </button>
                <button class="btn btn-danger btn-sm" @click="deleteUser(user)">
                  Delete
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-else class="text-center mt-5">
        <p class="text-muted">No users found.</p>
      </div>

      <!-- View User Modal -->
      <div
        class="modal fade"
        id="viewUserModal"
        tabindex="-1"
        aria-labelledby="viewUserModalLabel"
        aria-hidden="true" v-if="selectedUser"
      >
        <div class="modal-dialog modal-dialog-centered">
          <div class="modal-content p-3">
            <div class="modal-header">
              <h5 class="modal-title" id="viewUserModalLabel">
                User Details
              </h5>
              <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
              <p><strong>Full Name:</strong> {{ selectedUser.fullname }}</p>
              <p><strong>Email:</strong> {{ selectedUser.email }}</p>
              <p><strong>Qualification:</strong> {{ selectedUser.qualification }}</p>
              <p><strong>Date of Birth:</strong> {{ selectedUser.dob }}</p>
              <p><strong>Active:</strong> {{ selectedUser.active ? "Yes" : "No" }}</p>
        
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  data() {
    return {
      users: [],
      searchQuery: "",
      selectedUser: null,
    };
  },
  computed: {
    filteredUsers() {
      const query = this.searchQuery.toLowerCase();
      return this.users.filter(
        (user) =>
          user.fullname.toLowerCase().includes(query) ||
          user.email.toLowerCase().includes(query)
      );
    },
  },

  methods: {
    async triggerExport() {
      const res = await fetch(location.origin + "/admin-create-csv", {
        headers: {
          "Authentication-Token": this.$store.state.auth_token,
        },
      });
      const task_id = (await res.json()).task_id;

      const interval = setInterval(async () => {
        const res = await fetch(`${location.origin}/admin-get-csv/${task_id}`);
        if (res.ok) {
          console.log("data is ready");
          window.open(`${location.origin}/admin-get-csv/${task_id}`);
          clearInterval(interval);
        }
      }, 100);
    },
    async viewUser(user) {
      const res = await fetch(`${location.origin}/api/users/${user.id}`, {
        headers: {
          "Content-Type": "application/json",
          "Authentication-Token": this.$store.state.auth_token,
        },
      });

      if (res.ok) {
        const data = await res.json();
        this.selectedUser = data;
        const modal = new bootstrap.Modal(
          document.getElementById("viewUserModal")
        );
        modal.show();
      } else {
        alert("Unable to fetch user data.");
      }
    },
    async flagUser(user) {
      const action = user.active ? "flag" : "unflag";
      const confirmFlag = confirm(
        `Are you sure you want to ${action} this user?`
      );

      if (!confirmFlag) return;

      const res = await fetch(
        `${location.origin}/api/users/${user.id}/toggle-active`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authentication-Token": this.$store.state.auth_token,
          },
        }
      );

      if (res.ok) {
        const data = await res.json();
        user.active = data.active;
      } else {
        alert("Failed to update user status");
      }
    },
    async deleteUser(user) {
      const confirmDelete = confirm(
        `Are you sure you want to delete ${user.fullname}?`
      );
      if (!confirmDelete) return;

      const res = await fetch(`${location.origin}/api/users/${user.id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          "Authentication-Token": this.$store.state.auth_token,
        },
      });

      if (res.ok) {
        this.users = this.users.filter((u) => u.id !== user.id); // Remove from UI
        alert(`${user.fullname} has been deleted.`);
      } else {
        alert("Failed to delete user.");
      }
    },
  },
  async mounted() {
    const res = await fetch(`${location.origin}/api/users`, {
      headers: {
        "Content-Type": "application/json",
        "Authentication-Token": this.$store.state.auth_token,
      },
    });
    if (res.ok) {
      this.users = await res.json();
      console.log("Fetched users:", this.users);
    }
  },
};
