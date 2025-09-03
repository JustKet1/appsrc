// stores/organizationStore.js
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import axios from 'axios'


export const useOrganizationStore = defineStore('organization', () => {
  const organizations = ref([])
  const currentPage = ref(1)
  const pageSize = ref(10)
  const totalCount = ref(0)
  const ordering = ref('id')
  const loading = ref(false)

  const totalPages = computed(() => Math.ceil(totalCount.value / pageSize.value))

  const fetchOrganizations = async () => {
    loading.value = true;
    try {
      const params = {
        page: currentPage.value,
        page_size: pageSize.value,
        ordering: ordering.value,
      };
      const response = await axios.get(`https://developer3.elros.info/api/v1/organizations/`, { params });
      organizations.value = [...response.data.results]; // Принудительное обновление массива
      totalCount.value = response.data.count;
    } catch (error) {
      console.error('Error fetching organizations:', error);
    } finally {
      loading.value = false;
    }
  }

  const deleteOrganization = async (orgId) => {
    try {
      await axios.delete(`https://developer3.elros.info/api/v1/organizations/${orgId}/`);
      // После удаления: обновляем данные, начиная с первой страницы
      currentPage.value = 1;
      await fetchOrganizations();
    } catch (error) {
      console.error('Ошибка удаления организации: ', error);
      throw error;
    }
  }

  const addOrganization = async (organizationData) => {
    try {
      const response = await axios.post(`https://developer3.elros.info/api/v1/organizations/`, {
        ...organizationData,
        is_active: true
      })
      return response.data
    } catch (error) {
      console.error('Ошибка добавления организации:', error)
      throw error
    }
  }

  const setPage = (page) => {
    currentPage.value = page
    fetchOrganizations()
  }

  const setPageSize = (size) => {
    pageSize.value = size
    currentPage.value = 1
    fetchOrganizations()
  }

  const setOrdering = (field) => {
    if (ordering.value === field) {
      ordering.value = `-${field}`
    } else if (ordering.value === `-${field}`) {
      ordering.value = 'id'
    } else {
      ordering.value = field
    }
    fetchOrganizations()
  }

  return {
    organizations,
    currentPage,
    pageSize,
    totalCount,
    ordering,
    loading,
    totalPages,
    fetchOrganizations,
    deleteOrganization,
    addOrganization,
    setPage,
    setPageSize,
    setOrdering
  }
})