export default {
  props: ["name", "description", "sub_id"],
  template: `
  <div class="card shadow p-3 w-100" style="max-width: 600px; min-height: 260px;">

  <div class="card-body">
    <h4 
      class="card-title fw-bold cursor-pointer" 
      @click="$router.push('/subject/' + sub_id + '/chapters')"
      style="cursor: pointer;"
    >
      {{ name }}
    </h4>
    <hr>
    <p class="card-text text-muted mt-4">
      <strong>Description:</strong> {{ description }}
    </p>
    <center><button 
      class="btn btn-primary mt-4 w-100"
      @click="$router.push('/subject/' + sub_id + '/chapters')"
    >
      View
    </button></center>
  </div>
</div>

    `,
  computed: {
    formattedDate() {
      return new Date(this.date).toLocaleString();
    },
  },
};
