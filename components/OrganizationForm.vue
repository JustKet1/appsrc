<template>
  <div class="container mt-4">
    <div class="row justify-content-center">
      <div class="col-md-8">
        <div class="card">
          <div class="card-header">
            <div class="d-flex justify-content-between align-items-center">
              <h4 class="mb-0">Добавить организацию</h4>
              <button @click="goBack" class="btn btn-secondary">
                Назад
              </button>
            </div>
          </div>
          
          <div class="card-body">
            <form @submit.prevent="submitForm">
              <div class="mb-3">
                <label for="name" class="form-label">Название *</label>
                <input
                  type="text"
                  class="form-control"
                  :class="{ 'is-invalid': errors.name }"
                  id="name"
                  v-model="form.name"
                >
                <div v-if="errors.name" class="invalid-feedback">
                  {{ errors.name }}
                </div>
              </div>

              <div class="mb-3">
                <label for="short_name" class="form-label">Короткое название *</label>
                <input
                  type="text"
                  class="form-control"
                  :class="{ 'is-invalid': errors.short_name }"
                  id="short_name"
                  v-model="form.short_name"
                >
                <div v-if="errors.short_name" class="invalid-feedback">
                  {{ errors.short_name }}
                </div>
              </div>

              <div class="mb-3">
                <label for="description" class="form-label">Описание *</label>
                <textarea
                  class="form-control"
                  :class="{ 'is-invalid': errors.description }"
                  id="description"
                  v-model="form.description"
                  rows="3"
                ></textarea>
                <div v-if="errors.description" class="invalid-feedback">
                  {{ errors.description }}
                </div>
              </div>

              <div class="mb-3 form-check">
                <input
                  type="checkbox"
                  class="form-check-input"
                  id="is_active"
                  v-model="form.is_active"
                >
                <label class="form-check-label" for="is_active">
                  Активная организация
                </label>
              </div>

              <div class="d-grid gap-2">
                <button 
                  type="submit" 
                  class="btn btn-primary"
                  :disabled="loading"
                >
                  <span v-if="loading" class="spinner-border spinner-border-sm me-2"></span>
                  Создать организацию
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { useOrganizationStore } from '../stores/organizationStore'
import { useRouter } from 'vue-router'
import { reactive, ref } from 'vue'

export default {
  name: 'OrganizationForm',
  setup() {
    const store = useOrganizationStore()
    const router = useRouter()
    const loading = ref(false)

    const form = reactive({
      name: '',
      short_name: '',
      description: '',
      is_active: true
    })

    const errors = reactive({
      name: '',
      short_name: '',
      description: ''
    })

    const validateForm = () => {
      let isValid = true

      // Сброс ошибок
      Object.keys(errors).forEach(key => errors[key] = '')

      if (!form.name.trim()) {
        errors.name = 'Название обязательно для заполнения'
        isValid = false
      }

      if (!form.short_name.trim()) {
        errors.short_name = 'Короткое название обязательно для заполнения'
        isValid = false
      }

      if (!form.description.trim()) {
        errors.description = 'Описание обязательно для заполнения'
        isValid = false
      }

      return isValid
    }

    const submitForm = async () => {
      if (!validateForm()) return

      loading.value = true
      try {
        await store.addOrganization(form)
        router.push('/')
      } catch (error) {
        if (error.response?.data) {
          // Обработка ошибок сервера
          const serverErrors = error.response.data
          Object.keys(serverErrors).forEach(key => {
            if (errors.hasOwnProperty(key)) {
              errors[key] = serverErrors[key].join(', ')
            }
          })
        }
      } finally {
        loading.value = false
      }
    }

    const goBack = () => {
      router.push('/')
    }

    return {
      form,
      errors,
      loading,
      submitForm,
      goBack
    }
  }
}
</script>