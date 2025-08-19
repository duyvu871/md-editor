import { Button, type ButtonProps } from '@heroui/react'

export type ActionButtonProps = ButtonProps

export const ActionButton = ({ children, ...props }: ActionButtonProps) => {
  return (
    <Button size="sm" variant="flat" radius="md" {...props}>
      {children}
    </Button>
  )
}
