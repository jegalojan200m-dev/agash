import { Suspense } from 'react';
import { AssetsPageContainer } from '../../containers/assets-page';

export default function AssetsPage() {
  return (
    <Suspense fallback={null}>
      <AssetsPageContainer />
    </Suspense>
  );
}

