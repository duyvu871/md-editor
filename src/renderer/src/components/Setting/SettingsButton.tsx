import { settingsModalOpenAtom } from '@/store/settings'
import { Button } from '@heroui/react'
import { useAtom } from 'jotai'
import { ComponentProps } from 'react'
import { FiSettings } from 'react-icons/fi'

export function SettingsButton(props: ComponentProps<typeof Button>) {
    const [, setOpen] = useAtom(settingsModalOpenAtom)
    return (
        <Button
            {...props}
            isIconOnly={props.isIconOnly ?? true}
            variant={props.variant ?? 'flat'}
            onPress={() => setOpen(true)}
            size='sm'
        >
            <FiSettings />
        </Button>
    )
}
