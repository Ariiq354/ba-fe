<script setup lang="ts">
import type { Pemindahbukuan } from "../model";
import AlasanPenolakan from "~/components/modal/AlasanPenolakan.vue";
import { formatDate, formatTimestamp } from "~/utils/date";
import { formatRupiah } from "~/utils/format";
import {
  formatPemindahbukuanValue,
  getPemindahbukuanNominalLabel,
  tipePemindahbukuanLabels,
} from "../model";

const { transfer } = defineProps<{ transfer: Pemindahbukuan }>();
const emit = defineEmits<{ close: [] }>();
</script>

<template>
  <UModal
    title="Detail Pemindahbukuan"
    :description="transfer.kodeTransaksi"
    :ui="{ content: 'sm:max-w-2xl' }"
    :close="{ onClick: () => emit('close') }"
  >
    <template #body>
      <div class="space-y-5">
        <dl class="grid gap-4 sm:grid-cols-2">
          <div>
            <dt class="text-sm text-muted">Anggota Sumber</dt>
            <dd class="font-medium">
              {{ transfer.sourceMemberName }}
            </dd>
          </div>
          <div v-if="transfer.idUserTujuan !== null">
            <dt class="text-sm text-muted">Anggota Tujuan</dt>
            <dd class="font-medium">
              {{ transfer.destinationMemberName }}
            </dd>
          </div>
          <div>
            <dt class="text-sm text-muted">Akun Sumber</dt>
            <dd>{{ transfer.sourceAccountName }}</dd>
          </div>
          <div>
            <dt class="text-sm text-muted">
              {{
                transfer.tipePemindahbukuan === "pembelian_kembali_saham"
                  ? "Pembayaran melalui"
                  : "Akun Tujuan"
              }}
            </dt>
            <dd>{{ transfer.destinationAccountName }}</dd>
          </div>
          <div>
            <dt class="text-sm text-muted">Jenis Pemindahbukuan</dt>
            <dd>{{ tipePemindahbukuanLabels[transfer.tipePemindahbukuan] }}</dd>
          </div>
          <div>
            <dt class="text-sm text-muted">Tanggal Transaksi</dt>
            <dd class="tabular-nums">
              <time :datetime="transfer.tanggalTransaksi">
                {{ formatDate(transfer.tanggalTransaksi) }}
              </time>
            </dd>
          </div>
          <div>
            <dt class="text-sm text-muted">Nilai</dt>
            <dd class="font-semibold tabular-nums">
              {{ formatPemindahbukuanValue(transfer) }}
            </dd>
          </div>
          <div v-if="transfer.tipePemindahbukuan !== 'tabungan_ke_tabungan'">
            <dt class="text-sm text-muted">
              {{ getPemindahbukuanNominalLabel(transfer.tipePemindahbukuan) }}
            </dt>
            <dd class="tabular-nums">{{ formatRupiah(transfer.nominal) }}</dd>
          </div>
          <template
            v-if="
              transfer.tipePemindahbukuan === 'tabungan_ke_saham' ||
              transfer.tipePemindahbukuan === 'pembelian_kembali_saham'
            "
          >
            <div>
              <dt class="text-sm text-muted">Harga Jual per Lembar saat Pengajuan</dt>
              <dd class="tabular-nums">{{ formatRupiah(transfer.hargaPerSaham) }}</dd>
            </div>
            <div>
              <dt class="text-sm text-muted">Harga Nominal per Lembar</dt>
              <dd class="tabular-nums">{{ formatRupiah(transfer.hargaNominalPerSaham) }}</dd>
            </div>
            <div>
              <dt class="text-sm text-muted">Agio Saham</dt>
              <dd class="tabular-nums">{{ formatRupiah(transfer.agioSaham) }}</dd>
            </div>
          </template>
          <div>
            <dt class="text-sm text-muted">Diajukan Oleh</dt>
            <dd>{{ transfer.creatorName }}</dd>
          </div>
          <div>
            <dt class="text-sm text-muted">Diproses Oleh</dt>
            <dd>{{ transfer.approverName || "—" }}</dd>
          </div>
          <div>
            <dt class="text-sm text-muted">Waktu Pengajuan</dt>
            <dd class="tabular-nums">
              <time :datetime="transfer.createdAt">{{ formatTimestamp(transfer.createdAt) }}</time>
            </dd>
          </div>
          <div>
            <dt class="text-sm text-muted">Waktu Diproses</dt>
            <dd class="tabular-nums">
              <time v-if="transfer.approvedAt" :datetime="transfer.approvedAt">
                {{ formatTimestamp(transfer.approvedAt) }}
              </time>
              <template v-else>—</template>
            </dd>
          </div>
          <div class="sm:col-span-2">
            <dt class="text-sm text-muted">Keterangan</dt>
            <dd class="whitespace-pre-wrap wrap-break-word">
              {{ transfer.keterangan || "—" }}
            </dd>
          </div>
        </dl>
        <AlasanPenolakan
          v-if="transfer.statusApproved === 'rejected'"
          :reason="transfer.alasanPenolakan || '—'"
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
