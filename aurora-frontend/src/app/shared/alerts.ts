
import Swal from 'sweetalert2';

export const AuroraSwal = Swal.mixin({
  customClass: {
    popup: 'aurora-swal-popup',
    title: 'aurora-swal-title',
    htmlContainer: 'aurora-swal-body',
    confirmButton: 'aurora-swal-confirm',
    cancelButton: 'aurora-swal-cancel'
  },
  buttonsStyling: true,
  reverseButtons: true,
  showClass: {
    popup: 'aurora-swal-show'
  },
  hideClass: {
    popup: 'aurora-swal-hide'
  }
});

export const AuroraToast = Swal.mixin({
  toast: true,
  position: 'bottom-end',
  showConfirmButton: false,
  timer: 2500,
  timerProgressBar: true,
  customClass: {
    popup: 'aurora-toast'
  }
});