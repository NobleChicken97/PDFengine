import { Download, Loader2 } from 'lucide-react';
import { Button, type ButtonProps } from './button';

interface DownloadButtonProps extends Omit<ButtonProps, 'onClick'> {
  onDownload: () => void;
  downloading?: boolean;
  filename?: string;
}

export function DownloadButton({
  onDownload,
  downloading = false,
  filename,
  children,
  ...props
}: DownloadButtonProps) {
  return (
    <Button onClick={onDownload} disabled={downloading} {...props}>
      {downloading ? (
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      ) : (
        <Download className="mr-2 h-4 w-4" />
      )}
      {children || (filename ? `Download ${filename}` : 'Download')}
    </Button>
  );
}
