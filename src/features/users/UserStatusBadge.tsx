import Badge, { type BadgeTone } from '@/components/Badge'
import { userStatusLabels, type UserStatus } from '@/features/users/usersApi'

const tones: Record<UserStatus, BadgeTone> = {
  ACTIVE: 'green',
  SUSPENDED: 'red',
  WITHDRAWN: 'gray',
}

export default function UserStatusBadge({ status }: { status: UserStatus }) {
  return <Badge tone={tones[status]}>{userStatusLabels[status]}</Badge>
}
