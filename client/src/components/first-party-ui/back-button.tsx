import { useRouter } from '@tanstack/react-router'
import { Button } from '../ui/button'
import { ChevronLeft } from 'lucide-react'

export function BackButton() {
  const router = useRouter()

  return (
    <div className="mb-4">
      <Button
        variant="ghost"
        onClick={() => router.history.back()}
        aria-label="kembali"
        type="button"
        disabled={!router.history.canGoBack()}
      >
        <ChevronLeft className="w-4 h-4" />
        <span className="text-sm font-medium">Kembali</span>
      </Button>
    </div>
  )
}
