import { GroupMember } from "./groupmember";

export type Group = {
    groupName: string,
    groupCode: string,
    description: string,
    monthlyContribution: number,
    dueDate: string,
    totalAmount: number,
    id: string,
    virtualAccountId?: string | null;
    virtualAccountNumber?: string | null;
    virtualIfsc?: string | null;
    virtualUpiId?: string | null;
    escrowBalance?: number | string | null;
    escrowStatus?: string | null;
    groupmember: GroupMember[]
}