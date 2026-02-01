# Google Cloud Ayarları
provider "google" {
  # AŞAĞIDAKİ Tırnakların içine kendi Proje ID'ni yaz!
  project = "project-f17e680c-40b1-4f01-a04"
  region  = "us-central1"
  zone    = "us-central1-a"
}

# --- GÜVENLİK DUVARI (Portları Açıyoruz) ---
resource "google_compute_firewall" "allow_k8s" {
  name    = "allow-k8s-all"
  network = "default"

  allow {
    protocol = "tcp"
    ports    = ["22", "80", "443", "6443", "30000-32767"] # SSH, Web, Kubernetes, NodePort
  }

  source_ranges = ["0.0.0.0/0"] # Herkese açık (Sonra kısıtlarız)
}

# --- SUNUCU 1: YÖNETİM (Ops Server - 8GB RAM) ---
resource "google_compute_instance" "vm_ops" {
  name         = "vm-ops-manager"
  machine_type = "e2-standard-2" # 2 CPU, 8 GB RAM
  tags         = ["k8s-node"]

  boot_disk {
    initialize_params {
      image = "ubuntu-os-cloud/ubuntu-2204-lts"
      size  = 30 # 30 GB Disk
    }
  }

  network_interface {
    network = "default"
    access_config {} # Public IP ver
  }

  # SSH Anahtarını sunucuya gömüyoruz
  metadata = {
    ssh-keys = "root:${file("./gcp_key.pub")}"
  }
}

# --- SUNUCU 2: İŞÇİ (App Server - 4GB RAM) ---
resource "google_compute_instance" "vm_app" {
  name         = "vm-app-worker"
  machine_type = "e2-medium" # 2 CPU, 4 GB RAM
  tags         = ["k8s-node"]

  boot_disk {
    initialize_params {
      image = "ubuntu-os-cloud/ubuntu-2204-lts"
      size  = 25 # 25 GB Disk
    }
  }

  network_interface {
    network = "default"
    access_config {} # Public IP ver
  }

  metadata = {
    ssh-keys = "root:${file("./gcp_key.pub")}"
  }
}

# --- EKRANA IP ADRESLERİNİ YAZDIR ---
output "ops_ip" {
  value = google_compute_instance.vm_ops.network_interface.0.access_config.0.nat_ip
}

output "app_ip" {
  value = google_compute_instance.vm_app.network_interface.0.access_config.0.nat_ip
}
