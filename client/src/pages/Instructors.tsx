import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { db, storage } from "@/lib/firebase";
import { collection, query, where, getDocs, doc, updateDoc, Timestamp } from "firebase/firestore";
import { ref, getDownloadURL } from "firebase/storage";
import { useEffect, useState } from "react";
import { CheckCircle, XCircle, FileText, Car, IdCard, Clock, MapPin, DollarSign, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface Instructor {
  uid: string;
  Email: string;
  Name: string;
  Surname: string;
  Phone: string;
  type: string;
  photoURL?: string;
  City: string;
  cityCode?: string;
  CityPrice: number;
  FieldPrice: number;
  CarType: string;
  TeachingType: string;
  LessonDuration: string;
  PersonalId: string;
  BirthDate: string;
  approvalStatus: "pending" | "approved" | "rejected";
  isWorking: boolean;
  contractAccepted: boolean;
  contractAcceptedAt?: Timestamp;
  rating?: number;
  reviewCount?: number;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export default function Instructors() {
  const [instructors, setInstructors] = useState<Instructor[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedInstructor, setSelectedInstructor] = useState<Instructor | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchInstructors = async () => {
    try {
      setLoading(true);
      const usersRef = collection(db, "users");
      const q = query(usersRef, where("type", "==", "teacher"));
      const querySnapshot = await getDocs(q);
      
      const instructorsList: Instructor[] = [];
      querySnapshot.forEach((doc) => {
        instructorsList.push({ uid: doc.id, ...doc.data() } as Instructor);
      });
      
      setInstructors(instructorsList);
    } catch (error) {
      console.error("Error fetching instructors:", error);
      toast.error("Failed to load instructors");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInstructors();
  }, []);

  const handleApprove = async (instructorId: string) => {
    try {
      setActionLoading(true);
      const instructorRef = doc(db, "users", instructorId);
      await updateDoc(instructorRef, {
        approvalStatus: "approved",
        updatedAt: Timestamp.now(),
      });
      
      toast.success("Instructor approved successfully");
      await fetchInstructors();
      setDialogOpen(false);
    } catch (error) {
      console.error("Error approving instructor:", error);
      toast.error("Failed to approve instructor");
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async (instructorId: string) => {
    try {
      setActionLoading(true);
      const instructorRef = doc(db, "users", instructorId);
      await updateDoc(instructorRef, {
        approvalStatus: "rejected",
        updatedAt: Timestamp.now(),
      });
      
      toast.success("Instructor rejected");
      await fetchInstructors();
      setDialogOpen(false);
    } catch (error) {
      console.error("Error rejecting instructor:", error);
      toast.error("Failed to reject instructor");
    } finally {
      setActionLoading(false);
    }
  };

  const pendingInstructors = instructors.filter((i) => i.approvalStatus === "pending");
  const approvedInstructors = instructors.filter((i) => i.approvalStatus === "approved");
  const rejectedInstructors = instructors.filter((i) => i.approvalStatus === "rejected");

  const InstructorCard = ({ instructor }: { instructor: Instructor }) => (
    <Card 
      className="cursor-pointer hover:border-primary transition-colors"
      onClick={() => {
        setSelectedInstructor(instructor);
        setDialogOpen(true);
      }}
    >
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
              <span className="text-lg font-semibold text-primary">
                {instructor.Name[0]}{instructor.Surname[0]}
              </span>
            </div>
            <div>
              <CardTitle className="text-lg">
                {instructor.Name} {instructor.Surname}
              </CardTitle>
              <CardDescription className="flex items-center gap-2 mt-1">
                <MapPin className="h-3 w-3" />
                {instructor.City}
              </CardDescription>
            </div>
          </div>
          <Badge
            variant={
              instructor.approvalStatus === "approved"
                ? "default"
                : instructor.approvalStatus === "pending"
                ? "secondary"
                : "destructive"
            }
          >
            {instructor.approvalStatus}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Car className="h-4 w-4" />
            <span>{instructor.CarType}</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <Clock className="h-4 w-4" />
            <span>{instructor.LessonDuration} min</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <DollarSign className="h-4 w-4" />
            <span>City: {instructor.CityPrice} GEL</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <DollarSign className="h-4 w-4" />
            <span>Field: {instructor.FieldPrice} GEL</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Instructor Verification</h1>
          <p className="text-muted-foreground mt-2">
            Review and manage instructor applications
          </p>
        </div>

        <Tabs defaultValue="pending" className="space-y-4">
          <TabsList>
            <TabsTrigger value="pending">
              Pending ({pendingInstructors.length})
            </TabsTrigger>
            <TabsTrigger value="approved">
              Approved ({approvedInstructors.length})
            </TabsTrigger>
            <TabsTrigger value="rejected">
              Rejected ({rejectedInstructors.length})
            </TabsTrigger>
            <TabsTrigger value="all">
              All ({instructors.length})
            </TabsTrigger>
          </TabsList>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <>
              <TabsContent value="pending" className="space-y-4">
                {pendingInstructors.length === 0 ? (
                  <Card>
                    <CardContent className="py-12 text-center text-muted-foreground">
                      No pending instructor applications
                    </CardContent>
                  </Card>
                ) : (
                  <div className="grid gap-4 md:grid-cols-2">
                    {pendingInstructors.map((instructor) => (
                      <InstructorCard key={instructor.uid} instructor={instructor} />
                    ))}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="approved" className="space-y-4">
                {approvedInstructors.length === 0 ? (
                  <Card>
                    <CardContent className="py-12 text-center text-muted-foreground">
                      No approved instructors yet
                    </CardContent>
                  </Card>
                ) : (
                  <div className="grid gap-4 md:grid-cols-2">
                    {approvedInstructors.map((instructor) => (
                      <InstructorCard key={instructor.uid} instructor={instructor} />
                    ))}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="rejected" className="space-y-4">
                {rejectedInstructors.length === 0 ? (
                  <Card>
                    <CardContent className="py-12 text-center text-muted-foreground">
                      No rejected instructors
                    </CardContent>
                  </Card>
                ) : (
                  <div className="grid gap-4 md:grid-cols-2">
                    {rejectedInstructors.map((instructor) => (
                      <InstructorCard key={instructor.uid} instructor={instructor} />
                    ))}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="all" className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  {instructors.map((instructor) => (
                    <InstructorCard key={instructor.uid} instructor={instructor} />
                  ))}
                </div>
              </TabsContent>
            </>
          )}
        </Tabs>
      </div>

      {/* Instructor Detail Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle>Instructor Details</DialogTitle>
            <DialogDescription>
              Review instructor information and documents
            </DialogDescription>
          </DialogHeader>

          {selectedInstructor && (
            <ScrollArea className="h-[60vh] pr-4">
              <div className="space-y-6">
                {/* Personal Information */}
                <div>
                  <h3 className="text-lg font-semibold mb-3">Personal Information</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Full Name</p>
                      <p className="font-medium">
                        {selectedInstructor.Name} {selectedInstructor.Surname}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Email</p>
                      <p className="font-medium">{selectedInstructor.Email}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Phone</p>
                      <p className="font-medium">{selectedInstructor.Phone}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Personal ID</p>
                      <p className="font-medium">{selectedInstructor.PersonalId}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Birth Date</p>
                      <p className="font-medium">{selectedInstructor.BirthDate}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">City</p>
                      <p className="font-medium">{selectedInstructor.City}</p>
                    </div>
                  </div>
                </div>

                <Separator />

                {/* Teaching Information */}
                <div>
                  <h3 className="text-lg font-semibold mb-3">Teaching Information</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Car Type</p>
                      <p className="font-medium">{selectedInstructor.CarType}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Teaching Type</p>
                      <p className="font-medium">{selectedInstructor.TeachingType}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Lesson Duration</p>
                      <p className="font-medium">{selectedInstructor.LessonDuration} minutes</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">City Price</p>
                      <p className="font-medium">{selectedInstructor.CityPrice} GEL</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Field Price</p>
                      <p className="font-medium">{selectedInstructor.FieldPrice} GEL</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Status</p>
                      <Badge
                        variant={
                          selectedInstructor.approvalStatus === "approved"
                            ? "default"
                            : selectedInstructor.approvalStatus === "pending"
                            ? "secondary"
                            : "destructive"
                        }
                      >
                        {selectedInstructor.approvalStatus}
                      </Badge>
                    </div>
                  </div>
                </div>

                <Separator />

                {/* Documents Section */}
                <div>
                  <h3 className="text-lg font-semibold mb-3">Documents</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Documents are stored in Firebase Storage. Access Firebase Console to view uploaded files.
                  </p>
                  <div className="grid gap-2">
                    <div className="flex items-center gap-2 p-3 border rounded-lg">
                      <FileText className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">Driving License</span>
                    </div>
                    <div className="flex items-center gap-2 p-3 border rounded-lg">
                      <FileText className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">Car Technical Passport</span>
                    </div>
                    <div className="flex items-center gap-2 p-3 border rounded-lg">
                      <FileText className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">Car Photos</span>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                {selectedInstructor.approvalStatus === "pending" && (
                  <div className="flex gap-3 pt-4">
                    <Button
                      className="flex-1"
                      onClick={() => handleApprove(selectedInstructor.uid)}
                      disabled={actionLoading}
                    >
                      {actionLoading ? (
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      ) : (
                        <CheckCircle className="h-4 w-4 mr-2" />
                      )}
                      Approve Instructor
                    </Button>
                    <Button
                      variant="destructive"
                      className="flex-1"
                      onClick={() => handleReject(selectedInstructor.uid)}
                      disabled={actionLoading}
                    >
                      {actionLoading ? (
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      ) : (
                        <XCircle className="h-4 w-4 mr-2" />
                      )}
                      Reject Application
                    </Button>
                  </div>
                )}
              </div>
            </ScrollArea>
          )}
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
