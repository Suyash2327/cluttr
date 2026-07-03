import mongoose from "mongoose";
export declare const UserModel: mongoose.Model<{
    createdAt: NativeDate;
    updatedAt: NativeDate;
} & {
    name: string;
    email: string;
    password: string;
}, {}, {}, {}, mongoose.Document<unknown, {}, {
    createdAt: NativeDate;
    updatedAt: NativeDate;
} & {
    name: string;
    email: string;
    password: string;
}, {}, {
    timestamps: true;
}> & {
    createdAt: NativeDate;
    updatedAt: NativeDate;
} & {
    name: string;
    email: string;
    password: string;
} & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}, mongoose.Schema<any, mongoose.Model<any, any, any, any, any, any>, {}, {}, {}, {}, {
    timestamps: true;
}, {
    createdAt: NativeDate;
    updatedAt: NativeDate;
} & {
    name: string;
    email: string;
    password: string;
}, mongoose.Document<unknown, {}, mongoose.FlatRecord<{
    createdAt: NativeDate;
    updatedAt: NativeDate;
} & {
    name: string;
    email: string;
    password: string;
}>, {}, mongoose.ResolveSchemaOptions<{
    timestamps: true;
}>> & mongoose.FlatRecord<{
    createdAt: NativeDate;
    updatedAt: NativeDate;
} & {
    name: string;
    email: string;
    password: string;
}> & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}>>;
export declare const HabitModel: mongoose.Model<{
    createdAt: NativeDate;
    updatedAt: NativeDate;
} & {
    userId: mongoose.Types.ObjectId;
    title: string;
    goal: string;
    targetCount: number;
    unit: string;
    frequency: "daily" | "weekly" | "monthly";
    color: string;
    icon: string;
    streak: number;
    bestStreak: number;
    completions: mongoose.Types.DocumentArray<{
        date: NativeDate;
        count: number;
    }, mongoose.Types.Subdocument<mongoose.mongo.BSON.ObjectId, any, {
        date: NativeDate;
        count: number;
    }> & {
        date: NativeDate;
        count: number;
    }>;
}, {}, {}, {}, mongoose.Document<unknown, {}, {
    createdAt: NativeDate;
    updatedAt: NativeDate;
} & {
    userId: mongoose.Types.ObjectId;
    title: string;
    goal: string;
    targetCount: number;
    unit: string;
    frequency: "daily" | "weekly" | "monthly";
    color: string;
    icon: string;
    streak: number;
    bestStreak: number;
    completions: mongoose.Types.DocumentArray<{
        date: NativeDate;
        count: number;
    }, mongoose.Types.Subdocument<mongoose.mongo.BSON.ObjectId, any, {
        date: NativeDate;
        count: number;
    }> & {
        date: NativeDate;
        count: number;
    }>;
}, {}, {
    timestamps: true;
}> & {
    createdAt: NativeDate;
    updatedAt: NativeDate;
} & {
    userId: mongoose.Types.ObjectId;
    title: string;
    goal: string;
    targetCount: number;
    unit: string;
    frequency: "daily" | "weekly" | "monthly";
    color: string;
    icon: string;
    streak: number;
    bestStreak: number;
    completions: mongoose.Types.DocumentArray<{
        date: NativeDate;
        count: number;
    }, mongoose.Types.Subdocument<mongoose.mongo.BSON.ObjectId, any, {
        date: NativeDate;
        count: number;
    }> & {
        date: NativeDate;
        count: number;
    }>;
} & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}, mongoose.Schema<any, mongoose.Model<any, any, any, any, any, any>, {}, {}, {}, {}, {
    timestamps: true;
}, {
    createdAt: NativeDate;
    updatedAt: NativeDate;
} & {
    userId: mongoose.Types.ObjectId;
    title: string;
    goal: string;
    targetCount: number;
    unit: string;
    frequency: "daily" | "weekly" | "monthly";
    color: string;
    icon: string;
    streak: number;
    bestStreak: number;
    completions: mongoose.Types.DocumentArray<{
        date: NativeDate;
        count: number;
    }, mongoose.Types.Subdocument<mongoose.mongo.BSON.ObjectId, any, {
        date: NativeDate;
        count: number;
    }> & {
        date: NativeDate;
        count: number;
    }>;
}, mongoose.Document<unknown, {}, mongoose.FlatRecord<{
    createdAt: NativeDate;
    updatedAt: NativeDate;
} & {
    userId: mongoose.Types.ObjectId;
    title: string;
    goal: string;
    targetCount: number;
    unit: string;
    frequency: "daily" | "weekly" | "monthly";
    color: string;
    icon: string;
    streak: number;
    bestStreak: number;
    completions: mongoose.Types.DocumentArray<{
        date: NativeDate;
        count: number;
    }, mongoose.Types.Subdocument<mongoose.mongo.BSON.ObjectId, any, {
        date: NativeDate;
        count: number;
    }> & {
        date: NativeDate;
        count: number;
    }>;
}>, {}, mongoose.ResolveSchemaOptions<{
    timestamps: true;
}>> & mongoose.FlatRecord<{
    createdAt: NativeDate;
    updatedAt: NativeDate;
} & {
    userId: mongoose.Types.ObjectId;
    title: string;
    goal: string;
    targetCount: number;
    unit: string;
    frequency: "daily" | "weekly" | "monthly";
    color: string;
    icon: string;
    streak: number;
    bestStreak: number;
    completions: mongoose.Types.DocumentArray<{
        date: NativeDate;
        count: number;
    }, mongoose.Types.Subdocument<mongoose.mongo.BSON.ObjectId, any, {
        date: NativeDate;
        count: number;
    }> & {
        date: NativeDate;
        count: number;
    }>;
}> & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}>>;
//# sourceMappingURL=db.d.ts.map