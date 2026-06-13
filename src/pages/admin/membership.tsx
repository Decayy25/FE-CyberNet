import  { Fragment, type ReactElement } from "react";
import PageHead from "@/components/PageHead"
import AdminLayout from "@/components/layouts/AdminLayout";
import MembershipTable from "@/components/MembershipTable"; 

const MembershipPage = () => {
  return (
    <Fragment>
      <PageHead title="Membership Plans | CyberNet" />
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-white">
          Membership Management
        </h1>
        <p className="text-sm text-gray-400">
          Kelola paket internet dan harga layanan.
        </p>
      </div>

      {/* Panggil komponen tabel CRUD disini */}
      <MembershipTable />
    </Fragment>
  );
}

// Pasang layout agar sidebar tidak re-render saat pindah page
MembershipPage.getLayout = function getLayout(page: ReactElement) {
  return <AdminLayout>{page}</AdminLayout>;
};

export default MembershipPage