<script setup lang="ts">
import type { MutasiSimpanan } from "../model";
import AlasanPenolakan from "~/components/modal/AlasanPenolakan.vue";
import { formatDate, formatTimestamp } from "~/utils/date";
import { formatRupiah } from "~/utils/format";

const { mutasi } = defineProps<{ mutasi: MutasiSimpanan }>();
const emit = defineEmits<{ close: [] }>();
</script>

<template>
  <UModal
    title="Detail Mutasi Simpanan"
    :description="mutasi.kodeTransaksi"
    :ui="{ content: 'sm:max-w-2xl' }"
    :close="{ onClick: () => emit('close') }"
  >
    <template #body>
      <div class="space-y-5">
        <dl class="grid gap-4 sm:grid-cols-2">
          <div>
            <dt class="text-sm text-muted">Anggota</dt>
            <dd class="font-medium">
              {{ mutasi.memberName }}
            </dd>
          </div>
          <div>
            <dt class="text-sm text-muted">Tanggal Transaksi</dt>
            <dd class="tabular-nums">
              <time :datetime="mutasi.tanggalTransaksi">
                {{ formatDate(mutasi.tanggalTransaksi) }}
              </time>
            </dd>
          </div>
          <div>
            <dt class="text-sm text-muted">Jenis Transaksi</dt>
            <dd class="capitalize">{{ mutasi.jenisTransaksi }} {{ mutasi.jenisSimpanan }}</dd>
          </div>
          <div>
            <dt class="text-sm text-muted">Metode</dt>
            <dd>{{ mutasi.metodePembayaran }}</dd>
          </div>
          <div>
            <dt class="text-sm text-muted">Nominal</dt>
            <dd class="font-semibold tabular-nums">
              {{ formatRupiah(mutasi.nilaiTransaksi) }}
            </dd>
          </div>
          <div>
            <dt class="text-sm text-muted">Diinput Oleh</dt>
            <dd>{{ mutasi.creatorName }}</dd>
          </div>
          <template v-if="mutasi.jenisSimpanan === 'saham'">
            <div>
              <dt class="text-sm text-muted">Jumlah Saham</dt>
              <dd class="tabular-nums">{{ mutasi.jumlahSaham.toLocaleString("id-ID") }} lembar</dd>
            </div>
            <div>
              <dt class="text-sm text-muted">Harga per Saham</dt>
              <dd class="tabular-nums">{{ formatRupiah(mutasi.hargaPerSaham) }}</dd>
            </div>
            <div>
              <dt class="text-sm text-muted">Harga Nominal per Saham</dt>
              <dd class="tabular-nums">{{ formatRupiah(mutasi.hargaNominalPerSaham) }}</dd>
            </div>
            <div>
              <dt class="text-sm text-muted">Agio Saham</dt>
              <dd class="tabular-nums">{{ formatRupiah(mutasi.agioSaham) }}</dd>
            </div>
            <div>
              <dt class="text-sm text-muted">Jumlah Saham Setelah Transaksi</dt>
              <dd class="tabular-nums">
                {{
                  mutasi.jumlahSahamSetelahTransaksi === null
                    ? "—"
                    : `${mutasi.jumlahSahamSetelahTransaksi.toLocaleString("id-ID")} lembar`
                }}
              </dd>
            </div>
          </template>
          <div v-else>
            <dt class="text-sm text-muted">Saldo Setelah Transaksi</dt>
            <dd class="tabular-nums">
              {{
                mutasi.saldoSetelahTransaksi === null
                  ? "—"
                  : formatRupiah(mutasi.saldoSetelahTransaksi)
              }}
            </dd>
          </div>
          <div>
            <dt class="text-sm text-muted">Diproses Oleh</dt>
            <dd>{{ mutasi.approverName || "—" }}</dd>
          </div>
          <div>
            <dt class="text-sm text-muted">Waktu Pengajuan</dt>
            <dd class="tabular-nums">
              <time :datetime="mutasi.createdAt">{{ formatTimestamp(mutasi.createdAt) }}</time>
            </dd>
          </div>
          <div>
            <dt class="text-sm text-muted">Waktu Diproses</dt>
            <dd class="tabular-nums">
              <time v-if="mutasi.approvedAt" :datetime="mutasi.approvedAt">
                {{ formatTimestamp(mutasi.approvedAt) }}
              </time>
              <template v-else>—</template>
            </dd>
          </div>
          <div class="sm:col-span-2">
            <dt class="text-sm text-muted">Keterangan</dt>
            <dd class="whitespace-pre-wrap wrap-break-word">
              {{ mutasi.keterangan || "—" }}
            </dd>
          </div>
        </dl>
        <AlasanPenolakan
          v-if="mutasi.statusApproved === 'rejected'"
          :reason="mutasi.alasanPenolakan || '—'"
        />
      </div>
    </template>
    <template #footer>
      <div class="flex w-full justify-end gap-2">
        <UButton color="neutral" variant="ghost" @click="emit('close')"> Tutup </UButton>
      </div>
    </template>
  </UModal>
</template>
