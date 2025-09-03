<template>
  <div class="container mt-4">
    <div class="d-flex justify-content-between align-items-center mb-4">
      <h2>Список организаций</h2>
      <div>
        <button @click="fetchData" class="btn btn-outline-secondary me-2" :disabled="loading">
          <span v-if="loading" class="spinner-border spinner-border-sm me-1"></span>
          Обновить
        </button>
        <router-link to="/add" class="btn btn-primary">
          Добавить организацию
        </router-link>
      </div>
    </div>

    <!-- Сообщения об ошибках -->
    <div v-if="error" class="alert alert-danger alert-dismissible fade show" role="alert">
      <strong>Ошибка:</strong> {{ error }}
      <button type="button" class="btn-close" @click="clearError"></button>
    </div>

    <div v-if="loading" class="text-center py-4">
      <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">Загрузка...</span>
      </div>
      <p class="mt-2 text-muted">Загрузка данных...</p>
    </div>

    <div v-else>
      <div v-if="organizations.length === 0 && !error" class="alert alert-info">
        <h4>Организации не найдены</h4>
        <p>Нет данных для отображения.</p>
      </div>

      <div v-else-if="organizations.length > 0">
        <div class="table-responsive">
          <table class="table table-striped table-hover">
            <thead class="table-dark">
              <tr>
                <th @click="setOrdering('id')" class="clickable">
                  ID
                  <span v-if="ordering === 'id'">↑</span>
                  <span v-else-if="ordering === '-id'">↓</span>
                </th>
                <th @click="setOrdering('name')" class="clickable">
                  Название
                  <span v-if="ordering === 'name'">↑</span>
                  <span v-else-if="ordering === '-name'">↓</span>
                </th>
                <th @click="setOrdering('short_name')" class="clickable">
                  Короткое название
                  <span v-if="ordering === 'short_name'">↑</span>
                  <span v-else-if="ordering === '-short_name'">↓</span>
                </th>
                <th>Описание</th>
                <th @click="setOrdering('is_active')" class="clickable">
                  Активна
                  <span v-if="ordering === 'is_active'">↑</span>
                  <span v-else-if="ordering === '-is_active'">↓</span>
                </th>
                <th>Действия</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="org in organizations" :key="org.id">
                <td>{{ org.id }}</td>
                <td>{{ org.name }}</td>
                <td>{{ org.short_name }}</td>
                <td>{{ org.description || '—' }}</td>
                <td>
                  <span :class="['badge', org.is_active ? 'bg-success' : 'bg-secondary']">
                    {{ org.is_active ? 'Да' : 'Нет' }}
                  </span>
                </td>
                <td>
                  <button 
                    @click="deleteOrg(org.id)" 
                    class="btn btn-danger btn-sm"
                    :disabled="deletingId === org.id"
                    title="Удалить организацию"
                  >
                    <span v-if="deletingId === org.id" class="spinner-border spinner-border-sm me-1"></span>
                    Удалить
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Страницы -->
        <div class="d-flex justify-content-between align-items-center mt-4">
          <div class="d-flex align-items-center">
            <label class="me-2">Показывать по:</label>
            <select 
              :value="pageSize" 
              @change="updatePageSize"
              class="form-select form-select-sm"
              style="width: 80px;">
              <option value="1">1</option>
              <option value="5">5</option>
              <option value="10">10</option>
              <option value="15">15</option>
            </select>
          </div>
          
          <div class="d-flex align-items-center">
            <span class="text-muted me-3">
              Показано {{ organizations.length }} из {{ totalCount }} записей
            </span>
            <nav>
              <ul class="pagination mb-0">
                <li class="page-item" :class="{ disabled: currentPage === 1 }">
                  <button 
                    @click="setPage(currentPage - 1)" 
                    class="page-link"
                    :disabled="currentPage === 1"
                  >
                    &laquo;
                  </button>
                </li>
                
                <li 
                  v-for="page in visiblePages" 
                  :key="page"
                  class="page-item"
                  :class="{ active: currentPage === page }"
                >
                  <button @click="setPage(page)" class="page-link">
                    {{ page }}
                  </button>
                </li>
                
                <li class="page-item" :class="{ disabled: currentPage === totalPages }">
                  <button 
                    @click="setPage(currentPage + 1)" 
                    class="page-link"
                    :disabled="currentPage === totalPages"
                  >
                    &raquo;
                  </button>
                </li>
              </ul>
            </nav>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { useOrganizationStore } from '../stores/organizationStore'
import { computed, ref, onMounted } from 'vue'

export default {
  name: 'OrganizationList',
  setup() {
    const store = useOrganizationStore()
    const deletingId = ref(null)

    const organizations = computed(() => store.organizations)
    const currentPage = computed(() => store.currentPage)
    const pageSize = computed(() => store.pageSize)
    const ordering = computed(() => store.ordering)
    const totalCount = computed(() => store.totalCount)
    const totalPages = computed(() => store.totalPages)
    const loading = computed(() => store.loading)
    const error = computed(() => store.error)

    const visiblePages = computed(() => {
      const pages = []
      const maxVisible = 5
      let start = Math.max(1, currentPage.value - Math.floor(maxVisible / 2))
      let end = Math.min(totalPages.value, start + maxVisible - 1)
      
      if (end - start + 1 < maxVisible) {
        start = Math.max(1, end - maxVisible + 1)
      }
      
      for (let i = start; i <= end; i++) {
        pages.push(i)
      }
      return pages
    })

    const fetchData = () => {
      store.fetchOrganizations()
    }

    const setPage = (page) => {
      store.setPage(page)
    }

    const updatePageSize = (event) => {
      const newSize = parseInt(event.target.value)
      store.setPageSize(newSize)
    }

    const setOrdering = (field) => {
      store.setOrdering(field)
    }

    const clearError = () => {
      store.error = null
    }

    const deleteOrg = async (id) => {
      
      if (!confirm('Вы уверены, что хотите удалить эту организацию?')) {
        return;
      }
      deletingId.value = id;
      try {
        await store.deleteOrganization(id);
        // Если на текущей странице нет данных — переходим на предыдущую
        if (organizations.value.length === 0 && currentPage.value > 1) {
          store.setPage(currentPage.value - 1);
        }
      } catch (error) {
        alert('Ошибка при удалении организации: ' + (error.message || 'Неизвестная ошибка'));
      } finally {
        deletingId.value = null;
      }
      
    }

    // Загружаем данные при монтировании компонента
    onMounted(() => {
      fetchData()
    })

    return {
      organizations,
      currentPage,
      pageSize,
      ordering,
      totalCount,
      totalPages,
      loading,
      error,
      deletingId,
      visiblePages,
      fetchData,
      setPage,
      updatePageSize,
      setOrdering,
      clearError,
      deleteOrg
    }
  }
}
</script>

<style scoped>
.clickable {
  cursor: pointer;
  user-select: none;
  transition: background-color 0.2s;
}

.clickable:hover {
  background-color: #2c3e50 !important;
  color: white;
}

.table-hover tbody tr:hover {
  background-color: rgba(13, 110, 253, 0.1);
}

.spinner-border-sm {
  width: 1rem;
  height: 1rem;
}

.page-link {
  min-width: 40px;
  text-align: center;
}
</style>